import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { File, Paths } from 'expo-file-system';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

import type { LanguageCode } from './languages';
import type { VoiceConfig } from './settings';
import type { Message } from './strings';

export type Playback = {
  /** Settles when the reading ends by itself. */
  done: Promise<void>;
  stop: () => void;
};

export class SpeechError extends Error {
  constructor(readonly reason: Message) {
    super(reason.code);
  }
}

const TIMEOUT_MS = 20_000;

/** The last recording from ElevenLabs, so that hearing it again is free. */
let last: { request: string; uri: string } | null = null;

/** Has ElevenLabs read the text and returns the audio file. */
export async function fetchSpeech(text: string, language: LanguageCode, config: VoiceConfig): Promise<string> {
  const { key, voice, model, stability, similarity } = config;
  const body = JSON.stringify({
    text,
    model_id: model,
    // Short texts are easily taken for another language.
    ...(model !== 'eleven_multilingual_v2' && { language_code: language }),
    voice_settings: { stability, similarity_boost: similarity },
  });
  const request = `${voice} ${body}`;
  if (last?.request === request) return last.uri;

  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_128`,
      { method: 'POST', signal: abort.signal, headers: { 'content-type': 'application/json', 'xi-api-key': key }, body },
    );
    if (!response.ok) throw new SpeechError(await reasonOf(response));
    const audio = new Uint8Array(await response.arrayBuffer());
    const file = new File(Paths.cache, 'speech.mp3');
    last = null;
    await file.write(audio);
    last = { request, uri: file.uri };
    return file.uri;
  } finally {
    clearTimeout(timer);
  }
}

async function reasonOf(response: Response): Promise<Message> {
  const { detail } = await response.json().catch(() => ({ detail: null }));
  const code = String(detail?.code ?? detail?.status ?? '');
  if (/quota/.test(code)) return { code: 'voiceQuota' };
  if (response.status === 402) return { code: 'voicePlan' };
  if (/api_key|permission/.test(code) || response.status === 401) return { code: 'badVoiceKey' };
  if (/voice/.test(code) && response.status === 404) return { code: 'badVoice' };
  return { code: 'voiceStatus', detail: code || String(response.status) };
}

export function playFile(uri: string, speed: number): Playback {
  setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' }).catch(() => {});
  const player = createAudioPlayer(uri);
  let released = false;
  const stop = () => {
    if (released) return;
    released = true;
    player.pause(); // remove() alone lets it play on
    player.release();
  };
  const done = new Promise<void>((resolve, reject) => {
    player.addListener('playbackStatusUpdate', ({ didJustFinish, error }) => {
      if (!didJustFinish && !error) return;
      stop();
      if (error) reject(new SpeechError({ code: 'voiceStatus' }));
      else resolve();
    });
  });
  player.setPlaybackRate(speed);
  player.play();
  return { done, stop };
}

/** What the phone's engine calls these. */
const PHONE_CODES: Partial<Record<LanguageCode, string>> = { no: 'nb', tl: 'fil' };

/** The phone's own voice. */
export async function playOnPhone(text: string, code: LanguageCode, speed: number): Promise<Playback> {
  // The engine reads a language that it doesn't have in the phone's language, as gibberish.
  const wanted = [code, PHONE_CODES[code]];
  const voices = await Speech.getAvailableVoicesAsync();
  const found = voices.find((voice) => wanted.includes(voice.language.split(/[-_]/)[0]));
  if (!found) throw new SpeechError({ code: 'noVoice' });
  const language = Platform.OS === 'android' ? found.language.split(/[-_]/)[0] : found.language;

  const parts = split(text, Speech.maxSpeechInputLength);
  const done = new Promise<void>((resolve, reject) => {
    parts.forEach((part, i) =>
      Speech.speak(part, {
        language,
        rate: speed,
        onDone: i === parts.length - 1 ? () => resolve() : undefined,
        onError: () => reject(new SpeechError({ code: 'noVoice' })),
      }),
    );
  });
  return { done, stop: () => void Speech.stop() };
}

/** Pieces of at most max characters, cut between words where there are any. */
function split(text: string, max: number): string[] {
  const parts: string[] = [];
  let rest = text;
  while (rest.length > max) {
    const space = rest.lastIndexOf(' ', max);
    const end = space > 0 ? space : max;
    parts.push(rest.slice(0, end));
    rest = rest.slice(end);
  }
  return [...parts, rest];
}
