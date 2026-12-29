import { useCallback, useEffect, useRef, useState } from 'react';

import type { LanguageCode } from './languages';
import { DEFAULT_VOICE, loadVoice, saveVoice, type VoiceConfig } from './settings';
import { fetchSpeech, playFile, playOnPhone, SpeechError, type Playback } from './speech';
import type { Message } from './strings';

export type Speaker = ReturnType<typeof useSpeaker>;

/** Reads text aloud: with ElevenLabs when there is a key and it answers, else with the phone's voice. */
export function useSpeaker() {
  const [config, setConfigState] = useState<VoiceConfig>(DEFAULT_VOICE);
  const [state, setState] = useState<'idle' | 'loading' | 'speaking'>('idle');
  /** Why ElevenLabs was not used although there is a key, or why nothing is heard. */
  const [notice, setNotice] = useState<Message | null>(null);
  const job = useRef(0); // only the newest reading may play and change the state
  const playback = useRef<Playback | null>(null);

  useEffect(() => {
    loadVoice().then(setConfigState);
  }, []);

  const stop = useCallback(() => {
    job.current++;
    playback.current?.stop();
    playback.current = null;
    setState('idle');
    setNotice(null);
  }, []);

  const speak = useCallback(
    async (text: string, language: LanguageCode) => {
      stop();
      const id = job.current;
      const play = async (start: () => Promise<Playback>) => {
        const started = await start();
        if (id !== job.current) {
          started.stop();
          return;
        }
        playback.current = started;
        setState('speaking');
        await started.done;
      };

      setState('loading');
      try {
        if (config.key) {
          try {
            await play(async () => {
              const uri = await fetchSpeech(text, language, config);
              if (id !== job.current) throw new Error('Stopped');
              return playFile(uri, config.speed);
            });
            return;
          } catch (e) {
            if (id !== job.current) return;
            setNotice(e instanceof SpeechError ? e.reason : { code: 'voiceUnreachable' });
          }
        }
        await play(() => playOnPhone(text, language, config.speed));
      } catch (e) {
        if (id === job.current) setNotice(e instanceof SpeechError ? e.reason : { code: 'noVoice' });
      } finally {
        if (id === job.current) setState('idle');
      }
    },
    [config, stop],
  );

  const setConfig = useCallback((next: VoiceConfig) => {
    setConfigState(next);
    return saveVoice(next);
  }, []);

  return { config, setConfig, state, notice, speak, stop };
}
