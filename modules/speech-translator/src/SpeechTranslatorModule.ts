import { NativeModule, requireNativeModule } from 'expo';

import { SpeechTranslatorModuleEvents } from './SpeechTranslator.types';

declare class SpeechTranslatorModule extends NativeModule<SpeechTranslatorModuleEvents> {
  /** Those that come with the app and those downloaded. */
  installedSpeechModels(): Promise<string[]>;
  /** url: the gzipped model. */
  downloadSpeechModel(pack: string, url: string): Promise<void>;
  /** Deletes a downloaded model; does nothing for one that comes with the app. */
  removeSpeechModel(pack: string): Promise<void>;
  loadSpeechModel(pack: string): Promise<void>;
  startListening(pack: string, language: string): Promise<void>;
  /** Stops and returns the final text. */
  stopListening(): Promise<string>;
  isOfflineTranslationReady(from: string, to: string): Promise<boolean>;
  prepareOfflineTranslation(from: string, to: string): Promise<void>;
  translateOffline(text: string, from: string, to: string): Promise<string>;
}

export default requireNativeModule<SpeechTranslatorModule>('SpeechTranslator');
