import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useI18n } from '../i18n';
import type { LanguageCode } from '../languages';
import { MIN_TARGETS, type LanguageLists, type LanguagePair } from '../settings';
import type { Sky } from '../sky';
import { useSpeechModels } from '../useSpeechModels';
import { LanguagePicker } from './LanguagePicker';
import { Choices, GlassButton, Sheet, Text } from './ui';

type Props = {
  visible: boolean;
  onClose: () => void;
  sky: Sky;
  pair: LanguagePair;
  onPairChange: (pair: LanguagePair) => void;
  lists: LanguageLists;
  onListsChange: (lists: LanguageLists) => void;
};

/** Chooses the pair; a second page edits which languages there are to choose from. */
export function LanguageSheet({ visible, onClose, sky, pair, onPairChange, lists, onListsChange }: Props) {
  const { s, languageName } = useI18n();
  const [editing, setEditing] = useState<keyof LanguageLists | null>(null);
  const models = useSpeechModels();

  // A download may end after other changes.
  const latest = useRef({ lists, onListsChange });
  useEffect(() => {
    latest.current = { lists, onListsChange };
  });

  const named = (codes: LanguageCode[]) => codes.map((code) => ({ code, name: languageName(code) }));
  // Choosing the language that is already on the other side swaps them, where the lists allow it.
  const chooseFrom = (from: LanguageCode) => {
    if (from !== pair.to) onPairChange({ from, to: pair.to });
    else onPairChange({ from, to: lists.targets.includes(pair.from) ? pair.from : lists.targets.find((l) => l !== from)! });
  };

  const addSource = async (code: LanguageCode) => {
    if (!(await models.install(code))) return;
    const { lists: now, onListsChange: change } = latest.current;
    if (!now.sources.includes(code)) change({ ...now, sources: [...now.sources, code] });
  };
  const toggleSource = (code: LanguageCode) => {
    if (!lists.sources.includes(code)) {
      addSource(code);
      return;
    }
    const sources = lists.sources.filter((l) => l !== code);
    onListsChange({ ...lists, sources });
    models.keepOnly(sources);
  };
  const toggleTarget = (code: LanguageCode) => {
    const targets = lists.targets.includes(code)
      ? lists.targets.filter((l) => l !== code)
      : [...lists.targets, code];
    onListsChange({ ...lists, targets });
  };

  const back = () => setEditing(null);
  const title = editing === 'sources' ? s.editSources : editing === 'targets' ? s.editTargets : s.languagesTitle;

  return (
    <Sheet title={title} visible={visible} onClose={editing ? back : onClose} full={editing !== null} sky={sky}>
      {editing === 'sources' && (
        <LanguagePicker
          key="sources"
          sky={sky}
          note={s.sourcesNote}
          selected={lists.sources}
          least={1}
          onToggle={toggleSource}
          stateOf={models.stateOf}
        />
      )}
      {editing === 'targets' && (
        <LanguagePicker
          key="targets"
          sky={sky}
          note={s.targetsNote}
          selected={lists.targets}
          least={MIN_TARGETS}
          onToggle={toggleTarget}
        />
      )}
      {editing === null && (
        <>
          <View style={styles.heading}>
            <Text style={[styles.label, { color: sky.soft }]}>{s.youSpeak}</Text>
            <GlassButton label={s.editList} small onPress={() => setEditing('sources')} />
          </View>
          <Choices options={named(lists.sources)} selected={pair.from} onSelect={chooseFrom} ink={sky.ink} />
          <View style={styles.heading}>
            <Text style={[styles.label, { color: sky.soft }]}>{s.translateTo}</Text>
            <GlassButton label={s.editList} small onPress={() => setEditing('targets')} />
          </View>
          <Choices
            options={named(lists.targets.filter((code) => code !== pair.from))}
            selected={pair.to}
            onSelect={(to) => onPairChange({ from: pair.from, to })}
            ink={sky.ink}
          />
        </>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 10,
  },
  label: { fontSize: 15, fontWeight: '600' },
});
