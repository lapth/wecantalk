/** All languages that ML Kit translates. The app hears those with a pack. */
export const LANGUAGES = [
  { code: 'af', en: 'Afrikaans', vi: 'Afrikaans', pack: 'nl-sv-no-da-is-af' },
  { code: 'ar', en: 'Arabic', vi: 'Tiếng Ả Rập', pack: 'ar' },
  { code: 'be', en: 'Belarusian', vi: 'Tiếng Belarus', pack: 'be' },
  { code: 'bg', en: 'Bulgarian', vi: 'Tiếng Bulgaria', pack: 'bg-sr-hr-bs-sl-mk' },
  { code: 'bn', en: 'Bengali', vi: 'Tiếng Bengal', pack: 'bn' },
  { code: 'ca', en: 'Catalan', vi: 'Tiếng Catalan' },
  { code: 'cs', en: 'Czech', vi: 'Tiếng Séc', pack: 'pl-cs-sk' },
  { code: 'cy', en: 'Welsh', vi: 'Tiếng Wales' },
  { code: 'da', en: 'Danish', vi: 'Tiếng Đan Mạch', pack: 'nl-sv-no-da-is-af' },
  { code: 'de', en: 'German', vi: 'Tiếng Đức', pack: 'fr-de' },
  { code: 'el', en: 'Greek', vi: 'Tiếng Hy Lạp', pack: 'el' },
  { code: 'en', en: 'English', vi: 'Tiếng Anh', pack: 'en-es-it-pt' },
  { code: 'eo', en: 'Esperanto', vi: 'Quốc tế ngữ' },
  { code: 'es', en: 'Spanish', vi: 'Tây Ban Nha', pack: 'en-es-it-pt' },
  { code: 'et', en: 'Estonian', vi: 'Tiếng Estonia', pack: 'hu-fi-et' },
  { code: 'fa', en: 'Persian', vi: 'Tiếng Ba Tư', pack: 'fa' },
  { code: 'fi', en: 'Finnish', vi: 'Tiếng Phần Lan', pack: 'hu-fi-et' },
  { code: 'fr', en: 'French', vi: 'Tiếng Pháp', pack: 'fr-de' },
  { code: 'ga', en: 'Irish', vi: 'Tiếng Ireland' },
  { code: 'gl', en: 'Galician', vi: 'Tiếng Galicia' },
  { code: 'gu', en: 'Gujarati', vi: 'Tiếng Gujarat', pack: 'gu-bn-pa-si-or-as' },
  { code: 'he', en: 'Hebrew', vi: 'Tiếng Do Thái', pack: 'he' },
  { code: 'hi', en: 'Hindi', vi: 'Tiếng Hindi', pack: 'hi-mr-ur' },
  { code: 'hr', en: 'Croatian', vi: 'Tiếng Croatia', pack: 'bg-sr-hr-bs-sl-mk' },
  { code: 'ht', en: 'Haitian Creole', vi: 'Creole Haiti' },
  { code: 'hu', en: 'Hungarian', vi: 'Tiếng Hungary', pack: 'hu-fi-et' },
  { code: 'id', en: 'Indonesian', vi: 'Indonesia', pack: 'id-ms' },
  { code: 'is', en: 'Icelandic', vi: 'Tiếng Iceland', pack: 'nl-sv-no-da-is-af' },
  { code: 'it', en: 'Italian', vi: 'Tiếng Ý', pack: 'en-es-it-pt' },
  { code: 'ja', en: 'Japanese', vi: 'Tiếng Nhật', pack: 'ja' },
  { code: 'ka', en: 'Georgian', vi: 'Tiếng Gruzia', pack: 'ka-hy' },
  { code: 'kn', en: 'Kannada', vi: 'Tiếng Kannada', pack: 'ta-te-kn-ml' },
  { code: 'ko', en: 'Korean', vi: 'Tiếng Hàn', pack: 'ko' },
  { code: 'lt', en: 'Lithuanian', vi: 'Tiếng Litva', pack: 'lt-lv' },
  { code: 'lv', en: 'Latvian', vi: 'Tiếng Latvia', pack: 'lt-lv' },
  { code: 'mk', en: 'Macedonian', vi: 'Tiếng Macedonia', pack: 'bg-sr-hr-bs-sl-mk' },
  { code: 'mr', en: 'Marathi', vi: 'Tiếng Marathi', pack: 'hi-mr-ur' },
  { code: 'ms', en: 'Malay', vi: 'Tiếng Mã Lai', pack: 'id-ms' },
  { code: 'mt', en: 'Maltese', vi: 'Tiếng Malta' },
  { code: 'nl', en: 'Dutch', vi: 'Tiếng Hà Lan', pack: 'nl-sv-no-da-is-af' },
  { code: 'no', en: 'Norwegian', vi: 'Tiếng Na Uy', pack: 'nl-sv-no-da-is-af' },
  { code: 'pl', en: 'Polish', vi: 'Tiếng Ba Lan', pack: 'pl-cs-sk' },
  { code: 'pt', en: 'Portuguese', vi: 'Bồ Đào Nha', pack: 'en-es-it-pt' },
  { code: 'ro', en: 'Romanian', vi: 'Tiếng Romania', pack: 'ro-sq' },
  { code: 'ru', en: 'Russian', vi: 'Tiếng Nga', pack: 'en-ru-uk' },
  { code: 'sk', en: 'Slovak', vi: 'Tiếng Slovakia', pack: 'pl-cs-sk' },
  { code: 'sl', en: 'Slovenian', vi: 'Tiếng Slovenia', pack: 'bg-sr-hr-bs-sl-mk' },
  { code: 'sq', en: 'Albanian', vi: 'Tiếng Albania', pack: 'ro-sq' },
  { code: 'sv', en: 'Swedish', vi: 'Tiếng Thụy Điển', pack: 'nl-sv-no-da-is-af' },
  { code: 'sw', en: 'Swahili', vi: 'Tiếng Swahili' },
  { code: 'ta', en: 'Tamil', vi: 'Tiếng Tamil', pack: 'ta-te-kn-ml' },
  { code: 'te', en: 'Telugu', vi: 'Tiếng Telugu', pack: 'ta-te-kn-ml' },
  { code: 'th', en: 'Thai', vi: 'Tiếng Thái', pack: 'th-lo' },
  { code: 'tl', en: 'Filipino', vi: 'Tiếng Philippines' },
  { code: 'tr', en: 'Turkish', vi: 'Tiếng Thổ Nhĩ Kỳ', pack: 'tr-az' },
  { code: 'uk', en: 'Ukrainian', vi: 'Tiếng Ukraina', pack: 'en-ru-uk' },
  { code: 'ur', en: 'Urdu', vi: 'Tiếng Urdu', pack: 'hi-mr-ur' },
  { code: 'vi', en: 'Vietnamese', vi: 'Tiếng Việt', pack: 'vi' },
  { code: 'zh', en: 'Chinese', vi: 'Tiếng Trung', pack: 'zh' },
] as const satisfies readonly {
  code: string;
  /** Its name in each language of the interface. */
  en: string;
  vi: string;
  /** The TinyASR model that hears it. */
  pack?: string;
}[];

export type LanguageCode = (typeof LANGUAGES)[number]['code'];
export type Language = { code: LanguageCode; en: string; vi: string; pack?: string };

/** The first ones: their models come with the app (scripts/build-tinyasr.sh). */
export const DEFAULT_SOURCES: LanguageCode[] = ['vi', 'en'];

/** The first ones: the languages of big countries and of popular travel destinations. */
export const DEFAULT_TARGETS: LanguageCode[] = [
  'en', 'vi', 'zh', 'ja', 'ko', 'th', 'id', 'ms', 'hi', 'ar', 'ru', 'tr', 'fr', 'de', 'es', 'it', 'pt', 'el',
];

// The version that speech_jni.c was written for, as in scripts/build-tinyasr.sh.
const TINYASR = 'https://raw.githubusercontent.com/dkaraush/tinyasr/8bdecc4d2bdd3eb53f3c7961372f8b102ea86dd0/models';

export const packUrl = (pack: string) => `${TINYASR}/${pack}.tzf.gz`;

export function findLanguage(code: unknown): Language | undefined {
  return LANGUAGES.find((l) => l.code === code);
}

export const language = (code: LanguageCode) => findLanguage(code)!;
