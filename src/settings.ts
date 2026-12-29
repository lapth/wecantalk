import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

import { DEFAULT_SOURCES, DEFAULT_TARGETS, findLanguage, type LanguageCode } from './languages';
import { UI_LANGUAGES, type UiLanguage } from './strings';

export type LanguagePair = { from: LanguageCode; to: LanguageCode };

/** The languages to choose from, as the user arranged them. */
export type LanguageLists = { sources: LanguageCode[]; targets: LanguageCode[] };

export const DEFAULT_PAIR: LanguagePair = { from: 'vi', to: 'en' };
export const DEFAULT_LISTS: LanguageLists = { sources: DEFAULT_SOURCES, targets: DEFAULT_TARGETS };

/** Suggestions; the user can enter any other model. */
export const CLAUDE_MODELS = [
  { id: 'claude-haiku-5-5', name: 'Haiku 5.5', kind: 'haiku' },
  { id: 'claude-sonnet-5-6', name: 'Sonnet 5.6', kind: 'sonnet' },
  { id: 'claude-opus-5-6', name: 'Opus 5.6', kind: 'opus' },
] as const;

export const DEFAULT_MODEL: string = 'claude-haiku-5-5';

/** Without a key, translation is offline. */
export type ClaudeConfig = { key: string; model: string };

export const DEFAULT_CLAUDE: ClaudeConfig = { key: '', model: DEFAULT_MODEL };

/** Women's voices that ElevenLabs keeps for good; its older default voices end on 2026-12-31. */
export const VOICES = [
  { id: 'OZ0L6eISlOejga3XjDFt', name: 'Talia', kind: 'talia' },
  { id: 'QtY3JBOUKEB5xzrRfOKc', name: 'Maisie', kind: 'maisie' },
  { id: 'BFd5oBc2DDna33pSi4Gf', name: 'Alicia', kind: 'alicia' },
  { id: '22N9cF8z0o7y23njdyaY', name: 'Florence', kind: 'florence' },
] as const;

/** All of these speak Vietnamese, unlike eleven_multilingual_v2. */
export const VOICE_MODELS = [
  { id: 'eleven_v4_turbo', name: 'Eleven v4 Turbo', kind: 'turbo' },
  { id: 'eleven_v4', name: 'Eleven v4', kind: 'best' },
  { id: 'eleven_flash_v2_5', name: 'Eleven Flash v2.5', kind: 'flash' },
] as const;

/** Reading aloud. Without a key, the phone's own voice does it; only the speed applies to both. */
export type VoiceConfig = {
  key: string;
  voice: string;
  model: string;
  /** 0 is expressive, 1 is even. */
  stability: number;
  /** How close to the original voice, 0 to 1. */
  similarity: number;
  speed: number;
};

export const DEFAULT_VOICE: VoiceConfig = {
  key: '',
  voice: VOICES[0].id,
  model: VOICE_MODELS[0].id,
  stability: 0.5,
  similarity: 0.75,
  speed: 1,
};

export const SPEED = { min: 0.7, max: 1.5 };

/** What happens without a tap. */
export type Automatic = {
  /** Stop and translate when the user pauses. */
  translate: boolean;
  /** Read each translation aloud. */
  read: boolean;
};

export const DEFAULT_AUTOMATIC: Automatic = { translate: false, read: false };

const UI_LANGUAGE = 'uiLanguage';
const AUTOMATIC = 'automatic';
const PAIR = 'languagePair';
const LISTS = 'languageLists';
const CLAUDE_KEY = 'claudeApiKey';
const CLAUDE_MODEL = 'claudeModel';
const VOICE_KEY = 'elevenLabsApiKey';
const VOICE = 'voice';

/** installed: the speech models on this phone; a language without one can't be a source. */
export async function loadLists(installed: string[]): Promise<LanguageLists> {
  const saved = await readJson(LISTS);
  const known = (list: unknown) => (Array.isArray(list) ? list.flatMap((code) => findLanguage(code) ?? []) : []);
  const sources = known(saved?.sources).filter((l) => l.pack && installed.includes(l.pack));
  const targets = known(saved?.targets);
  return {
    sources: sources.length ? sources.map((l) => l.code) : DEFAULT_SOURCES,
    targets: targets.length >= MIN_TARGETS ? targets.map((l) => l.code) : DEFAULT_TARGETS,
  };
}

export const saveLists = (lists: LanguageLists) => AsyncStorage.setItem(LISTS, JSON.stringify(lists));

/** One can be the language that is spoken. */
export const MIN_TARGETS = 2;

export async function loadPair(lists: LanguageLists): Promise<LanguagePair> {
  return fitPair((await readJson(PAIR)) ?? DEFAULT_PAIR, lists);
}

/** The pair itself, or with languages from the lists where it has others. */
export function fitPair(pair: LanguagePair, { sources, targets }: LanguageLists): LanguagePair {
  const from = sources.includes(pair.from) ? pair.from : sources[0];
  const to = targets.includes(pair.to) && pair.to !== from ? pair.to : targets.find((code) => code !== from)!;
  return from === pair.from && to === pair.to ? pair : { from, to };
}

async function readJson(name: string) {
  try {
    return JSON.parse((await AsyncStorage.getItem(name)) ?? 'null');
  } catch {
    return null;
  }
}

export const savePair = (pair: LanguagePair) => AsyncStorage.setItem(PAIR, JSON.stringify(pair));

export async function loadAutomatic(): Promise<Automatic> {
  return { ...DEFAULT_AUTOMATIC, ...(await readJson(AUTOMATIC)) };
}

export const saveAutomatic = (automatic: Automatic) => AsyncStorage.setItem(AUTOMATIC, JSON.stringify(automatic));

export async function loadClaude(): Promise<ClaudeConfig> {
  const [key, model] = await Promise.all([
    SecureStore.getItemAsync(CLAUDE_KEY).catch(() => null),
    AsyncStorage.getItem(CLAUDE_MODEL).catch(() => null),
  ]);
  return { key: key ?? '', model: model || DEFAULT_MODEL };
}

/** The key is kept in the Android Keystore / iOS Keychain. */
export async function saveClaude({ key, model }: ClaudeConfig): Promise<void> {
  await (key ? SecureStore.setItemAsync(CLAUDE_KEY, key) : SecureStore.deleteItemAsync(CLAUDE_KEY));
  await AsyncStorage.setItem(CLAUDE_MODEL, model);
}

export async function loadVoice(): Promise<VoiceConfig> {
  const [key, saved] = await Promise.all([SecureStore.getItemAsync(VOICE_KEY).catch(() => null), readJson(VOICE)]);
  return { ...DEFAULT_VOICE, ...saved, key: key ?? '' };
}

export async function saveVoice({ key, ...rest }: VoiceConfig): Promise<void> {
  await (key ? SecureStore.setItemAsync(VOICE_KEY, key) : SecureStore.deleteItemAsync(VOICE_KEY));
  await AsyncStorage.setItem(VOICE, JSON.stringify(rest));
}

/** null when the user hasn't chosen one. */
export async function loadUiLanguage(): Promise<UiLanguage | null> {
  const saved = await AsyncStorage.getItem(UI_LANGUAGE).catch(() => null);
  return UI_LANGUAGES.find((l) => l.code === saved)?.code ?? null;
}

export const saveUiLanguage = (language: UiLanguage) => AsyncStorage.setItem(UI_LANGUAGE, language);
