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

const UI_LANGUAGE = 'uiLanguage';
const PAIR = 'languagePair';
const LISTS = 'languageLists';
const CLAUDE_KEY = 'claudeApiKey';
const CLAUDE_MODEL = 'claudeModel';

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

/** null when the user hasn't chosen one. */
export async function loadUiLanguage(): Promise<UiLanguage | null> {
  const saved = await AsyncStorage.getItem(UI_LANGUAGE).catch(() => null);
  return UI_LANGUAGES.find((l) => l.code === saved)?.code ?? null;
}

export const saveUiLanguage = (language: UiLanguage) => AsyncStorage.setItem(UI_LANGUAGE, language);
