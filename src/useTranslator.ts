import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, PermissionsAndroid, Platform } from 'react-native';

import SpeechTranslator from '../modules/speech-translator';
import { language } from './languages';
import {
  DEFAULT_AUTOMATIC,
  DEFAULT_PAIR,
  DEFAULT_CLAUDE,
  DEFAULT_LISTS,
  fitPair,
  loadAutomatic,
  loadClaude,
  loadLists,
  loadPair,
  saveAutomatic,
  saveClaude,
  saveLists,
  savePair,
  type Automatic,
  type ClaudeConfig,
  type LanguageLists,
  type LanguagePair,
} from './settings';
import type { Message } from './strings';
import { translate, type Translation } from './translate';

export type Phase = 'idle' | 'starting' | 'recording' | 'finishing';

/** A pause this long ends what the user says, if they want that. */
const PAUSE_MS = 3000;

const EMPTY = { committed: '', partial: '' };

export function useTranslator() {
  const [pair, setPairState] = useState<LanguagePair>(DEFAULT_PAIR);
  const [lists, setListsState] = useState<LanguageLists>(DEFAULT_LISTS);
  const [claude, setClaudeState] = useState<ClaudeConfig>(DEFAULT_CLAUDE);
  const [automatic, setAutomaticState] = useState<Automatic>(DEFAULT_AUTOMATIC);
  const [ready, setReady] = useState(false);
  const [phase, setPhaseState] = useState<Phase>('idle');
  const [transcript, setTranscript] = useState(EMPTY);
  const [translation, setTranslation] = useState<Translation | null>(null);
  const [translating, setTranslating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<Message | null>(null);

  // Readable at once by callbacks, unlike state.
  const phaseRef = useRef<Phase>('idle');
  const job = useRef(0); // only the newest translation may show its result

  const setPhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhaseState(next);
  }, []);

  useEffect(() => {
    (async () => {
      const installed = await SpeechTranslator.installedSpeechModels().catch(() => []);
      const savedLists = await loadLists(installed);
      setListsState(savedLists);
      setPairState(await loadPair(savedLists));
      setClaudeState(await loadClaude());
      setAutomaticState(await loadAutomatic());
      setReady(true);
    })();
    const subscription = SpeechTranslator.addListener('onTranscript', (event) => {
      if (phaseRef.current === 'recording') setTranscript(event);
    });
    return () => subscription.remove();
  }, []);

  // Get the speech model and the offline languages ready before they are needed.
  useEffect(() => {
    if (!ready) return;
    let current = true;
    const { from, to } = pair;
    SpeechTranslator.loadSpeechModel(language(from).pack!).catch((e) => setError(message(e)));
    (async () => {
      try {
        if (await SpeechTranslator.isOfflineTranslationReady(from, to)) return;
        if (current) setDownloading(true);
        await SpeechTranslator.prepareOfflineTranslation(from, to);
      } catch (e) {
        // Often no network yet: translating tries again and reports it.
        console.warn('Offline languages not ready:', e);
      } finally {
        if (current) setDownloading(false);
      }
    })();
    return () => {
      current = false;
    };
  }, [ready, pair]);

  const runTranslation = useCallback(async (text: string, languages: LanguagePair, config: ClaudeConfig) => {
    const id = ++job.current;
    setTranslation(null);
    setError(null);
    if (!text) {
      setTranslating(false);
      return;
    }
    setTranslating(true);
    try {
      const result = await translate(text, languages, config);
      if (id === job.current) setTranslation(result);
    } catch (e) {
      console.warn('Translation failed:', e);
      if (id === job.current) setError({ code: 'offlinePack' });
    } finally {
      if (id === job.current) setTranslating(false);
    }
  }, []);

  const start = useCallback(async () => {
    if (phaseRef.current !== 'idle') return;
    setPhase('starting');
    job.current++;
    setTranslating(false);
    setTranslation(null);
    setTranscript(EMPTY);
    setError(null);
    try {
      if (!(await askForMicrophone())) {
        setError({ code: 'microphone' });
        setPhase('idle');
        return;
      }
      await SpeechTranslator.startListening(language(pair.from).pack!, pair.from);
      setPhase('recording');
      activateKeepAwakeAsync().catch(() => {});
    } catch (e) {
      setError(message(e));
      setPhase('idle');
    }
  }, [pair, setPhase]);

  const stop = useCallback(async () => {
    if (phaseRef.current !== 'recording') return;
    setPhase('finishing');
    deactivateKeepAwake().catch(() => {});
    try {
      const text = await SpeechTranslator.stopListening();
      setTranscript({ committed: text, partial: '' });
      if (text) runTranslation(text, pair, claude);
      else setError({ code: 'notHeard' });
    } catch (e) {
      setError(message(e));
    } finally {
      setPhase('idle');
    }
  }, [pair, claude, runTranslation, setPhase]);

  // New words show that the user still speaks. Loudness would not do: there may be noise around.
  const heard = `${transcript.committed} ${transcript.partial}`.trim();
  useEffect(() => {
    if (!automatic.translate || phase !== 'recording' || !heard) return;
    const timer = setTimeout(stop, PAUSE_MS);
    return () => clearTimeout(timer);
  }, [automatic.translate, phase, heard, stop]);

  /** The user's correction of what was heard. */
  const editTranscript = useCallback(
    (text: string) => {
      if (phaseRef.current !== 'idle') return; // a new recording has replaced it
      setTranscript({ committed: text, partial: '' });
      runTranslation(text, pair, claude);
    },
    [pair, claude, runTranslation],
  );

  // Android silences the microphone of an app that is not on screen.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') stop();
    });
    return () => subscription.remove();
  }, [stop]);

  const setPair = useCallback(
    (next: LanguagePair) => {
      setPairState(next);
      savePair(next).catch(() => {});
      if (next.from !== pair.from) {
        // The old text is in another language.
        job.current++;
        setTranslating(false);
        setTranscript(EMPTY);
        setTranslation(null);
        setError(null);
      } else if (next.to !== pair.to) {
        runTranslation(transcript.committed, next, claude);
      }
    },
    [pair, transcript, claude, runTranslation],
  );

  /** Changes the languages on offer, and the chosen pair when it has one that is gone. */
  const setLists = useCallback(
    (next: LanguageLists) => {
      setListsState(next);
      saveLists(next).catch(() => {});
      const fitting = fitPair(pair, next);
      if (fitting !== pair) setPair(fitting);
    },
    [pair, setPair],
  );

  const canRetry = Boolean(error && transcript.committed && phase === 'idle');
  const retry = useCallback(
    () => runTranslation(transcript.committed, pair, claude),
    [transcript, pair, claude, runTranslation],
  );

  const setClaude = useCallback(async (next: ClaudeConfig) => {
    await saveClaude(next);
    setClaudeState(next);
  }, []);

  const setAutomatic = useCallback((next: Automatic) => {
    setAutomaticState(next);
    return saveAutomatic(next);
  }, []);

  return {
    automatic, setAutomatic,
    pair, setPair, lists, setLists, claude, setClaude, ready, phase, start, stop,
    transcript, editTranscript, translation, translating, downloading, error, canRetry, retry,
  };
}

async function askForMicrophone(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
  return result === PermissionsAndroid.RESULTS.GRANTED;
}

const message = (e: unknown): Message => ({ code: 'error', detail: e instanceof Error ? e.message : String(e) });
