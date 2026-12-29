import { useLocales } from 'expo-localization';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { language, type LanguageCode } from './languages';
import { loadUiLanguage, saveUiLanguage } from './settings';
import { STRINGS, type Message, type Strings, type UiLanguage } from './strings';

type I18n = {
  s: Strings;
  languageName: (code: LanguageCode) => string;
  say: (message: Message) => string;
  uiLanguage: UiLanguage;
  setUiLanguage: (language: UiLanguage) => void;
};

const Context = createContext<I18n | null>(null);

/** The app's text: in the language chosen in the settings, else the phone's, else English. */
export function I18nProvider({ children }: { children: ReactNode }) {
  const phone = useLocales()[0].languageCode === 'vi' ? 'vi' : 'en';
  // undefined until it is loaded, so that the text doesn't change language before the user's eyes
  const [chosen, setChosen] = useState<UiLanguage | null>();
  useEffect(() => {
    loadUiLanguage().then(setChosen);
  }, []);
  if (chosen === undefined) return null;

  const uiLanguage = chosen ?? phone;
  const setUiLanguage = (next: UiLanguage) => {
    setChosen(next);
    saveUiLanguage(next).catch(() => {});
  };
  const languageName = (code: LanguageCode) => language(code)[uiLanguage];
  const s = STRINGS[uiLanguage];
  const say = ({ code, detail }: Message) => s.messages[code] + (detail ? ` (${detail})` : '');
  return <Context value={{ s, say, languageName, uiLanguage, setUiLanguage }}>{children}</Context>;
}

export function useI18n(): I18n {
  const value = useContext(Context);
  if (!value) throw new Error('useI18n needs an I18nProvider');
  return value;
}
