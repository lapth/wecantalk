import { useCallback, useEffect, useRef, useState } from 'react';

import SpeechTranslator from '../modules/speech-translator';
import { language, packUrl, type LanguageCode } from './languages';

/** Of a speech model that isn't on the phone yet: 0 to 1 while it is downloaded. */
type Download = number | 'failed';

/** Downloads and deletes the speech models behind the source languages. One model can serve several. */
export function useSpeechModels() {
  const [installed, setInstalled] = useState<string[]>([]);
  const [downloads, setDownloads] = useState<Record<string, Download>>({});
  const running = useRef(new Map<string, Promise<boolean>>());

  const refresh = useCallback(
    () => SpeechTranslator.installedSpeechModels().then(setInstalled, () => {}),
    [],
  );

  useEffect(() => {
    refresh();
    const subscription = SpeechTranslator.addListener('onDownload', ({ pack, progress }) =>
      setDownloads((all) => ({ ...all, [pack]: progress })),
    );
    return () => subscription.remove();
  }, [refresh]);

  /** Resolves to whether the app can now hear the language. */
  const install = useCallback(
    (code: LanguageCode): Promise<boolean> => {
      const pack = language(code).pack!;
      if (installed.includes(pack)) return Promise.resolve(true);
      const download = async () => {
        setDownloads((all) => ({ ...all, [pack]: 0 }));
        try {
          await SpeechTranslator.downloadSpeechModel(pack, packUrl(pack));
          await refresh();
          setDownloads(({ [pack]: _, ...others }) => others);
          return true;
        } catch (e) {
          console.warn('Speech model not downloaded:', e);
          setDownloads((all) => ({ ...all, [pack]: 'failed' }));
          return false;
        } finally {
          running.current.delete(pack);
        }
      };
      const current = running.current.get(pack) ?? download();
      running.current.set(pack, current);
      return current;
    },
    [installed, refresh],
  );

  /** Deletes the models that none of these languages needs. */
  const keepOnly = useCallback(
    async (sources: LanguageCode[]) => {
      const needed = sources.map((code) => language(code).pack);
      const unused = installed.filter((pack) => !needed.includes(pack));
      await Promise.all(unused.map((pack) => SpeechTranslator.removeSpeechModel(pack))).catch(() => {});
      await refresh();
    },
    [installed, refresh],
  );

  const stateOf = (code: LanguageCode): 'installed' | 'missing' | Download => {
    const pack = language(code).pack!;
    return installed.includes(pack) ? 'installed' : (downloads[pack] ?? 'missing');
  };

  return { stateOf, install, keepOnly };
}
