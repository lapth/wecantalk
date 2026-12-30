# WeCanTalk

A voice translator for travellers and language learners. Tap the button, speak, tap again: the app shows what you said and its translation, and can read it aloud. It works offline.
Android works; iOS is next (see below).

How to use it and set up the keys: [English](docs/guide.md), [Tiếng Việt](docs/huong-dan.md).

- **Speech recognition:** [TinyASR](https://github.com/dkaraush/tinyasr), on the phone. Audio never leaves it. The models for Vietnamese and English come with the app (Spanish, Italian and Portuguese share the English one); the user can add 45 more languages, whose models (about 35 MB each) are downloaded once from TinyASR's repository and deleted when the language is removed.
- **Translation:** Google ML Kit on the device. It downloads each language once (about 30 MB) the first time it's needed. With a Claude API key (entered in the menu and kept in the Android Keystore), the app uses Claude when online, with the model set in the settings (Haiku 5.5 by default, any model ID can be entered), and falls back to ML Kit.

## Build for Android

Needs Node, JDK 17, the Android SDK with NDK 27.1.12297006, and [Rust](https://rustup.rs).

```sh
npm install
rustup target add aarch64-linux-android
scripts/build-tinyasr.sh        # once: builds TinyASR and fetches its models
npm run android                 # development build on a connected phone or emulator
```

For an APK that runs without the computer:

```sh
npx expo prebuild -p android
cd android && ./gradlew assembleRelease   # app/build/outputs/apk/release/app-release.apk
```

It is signed with the debug key: fine for your own phone, not for Google Play. Only 64-bit ARM phones are supported, because TinyASR doesn't compile for 32-bit ARM.

## Where things are

| Path | What |
|---|---|
| `App.tsx`, `src/components/` | the screen and its settings sheets |
| `src/scene/` | the animated sea: `useTide.ts` turns the voice into waves, `Scene.tsx` draws it with Skia |
| `src/sky.ts` | the colours for each time of day |
| `src/useTranslator.ts` | recording and translation state |
| `src/translate.ts` | Claude, with ML Kit as fallback |
| `src/speech.ts`, `src/useSpeaker.ts` | reading aloud: ElevenLabs, with the phone's own voice as fallback |
| `src/languages.ts` | the languages it hears and translates to |
| `src/strings.ts` | the app's own text, in Vietnamese and English |
| `modules/speech-translator/` | native module: microphone, TinyASR, ML Kit |

**Default languages:** `DEFAULT_SOURCES` and `DEFAULT_TARGETS` in `src/languages.ts`. To ship another speech model inside the app, add it to `PACKS` in `scripts/build-tinyasr.sh` and run the script.

**Reading aloud:** without a key, the phone's own text-to-speech reads the translation. With an ElevenLabs key (entered in the app), ElevenLabs does. Voices and models are suggested in `src/settings.ts`: use Infinity voices there, because ElevenLabs' older default voices end on 2026-12-31. Library voices need a paid ElevenLabs plan. A key only needs the Text to Speech permission.

## Later

- iOS: a Swift version of the native module (needs Xcode) and TinyASR built for iOS. The screen and logic are shared.

## License

GPL-3.0-or-later (see `LICENSE`), because TinyASR and its models are. Other components are listed in `THIRD_PARTY_NOTICES.md`.

Building the app for yourself is fine. Before sharing a built APK, note that it combines GPL code with Google ML Kit, which is closed source: TinyASR's app-store permission doesn't cover that, so ask TinyASR's authors or replace ML Kit first.

## Google Translate credit

Offline translation uses Google ML Kit, whose [terms](https://developers.google.com/ml-kit/language/translation/translation-terms) ask for credit. The app shows Google's badge (`assets/google-translate*.png`, don't alter it) below each offline translation, and the disclaimer in Settings. Before publishing:

- say in the store description that Google Translate powers the offline translation, with a link to https://cloud.google.com/translate
- declare ML Kit's usage data in the privacy policy and the store's data form
- don't use "Google" in the app's name
