import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { useI18n } from '../i18n';
import { LANGUAGES, type Language, type LanguageCode } from '../languages';
import type { Sky } from '../sky';
import { fieldStyle, Text } from './ui';

type Props = {
  sky: Sky;
  note: string;
  selected: LanguageCode[];
  /** How many must stay selected. */
  least: number;
  onToggle: (code: LanguageCode) => void;
  /** For source languages: only those that the app can hear are listed, with the state of their model. */
  stateOf?: (code: LanguageCode) => 'installed' | 'missing' | 'failed' | number;
};

/** All languages, to add to or remove from a list. */
export function LanguagePicker({ sky, note, selected, least, onToggle, stateOf }: Props) {
  const { s, languageName, uiLanguage } = useI18n();
  const [query, setQuery] = useState('');
  // The ones in use come first, and stay in place while the user changes them.
  const [first] = useState(selected);

  const all: readonly Language[] = LANGUAGES;
  const words = plain(query.trim());
  const shown = all
    .filter((l) => !stateOf || l.pack)
    .filter((l) => plain(l.en).includes(words) || plain(l.vi).includes(words))
    .sort(
      (a, b) =>
        Number(first.includes(b.code)) - Number(first.includes(a.code)) ||
        languageName(a.code).localeCompare(languageName(b.code), uiLanguage),
    );

  return (
    <View>
      <Text style={[styles.note, { color: sky.soft }]}>{note}</Text>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder={s.search}
        placeholderTextColor={sky.soft}
        accessibilityLabel={s.search}
        autoCorrect={false}
        style={fieldStyle}
      />
      {shown.map(({ code }) => {
        const on = selected.includes(code);
        const state = stateOf?.(code) ?? 'installed';
        const busy = !on && typeof state === 'number';
        const fixed = on && selected.length <= least;
        const detail = on || state === 'installed' ? '' : busy ? `${Math.round(state * 100)}%` : state === 'failed' ? s.downloadFailed : s.download;
        return (
          <Pressable
            key={code}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on, busy, disabled: fixed || busy }}
            disabled={fixed || busy}
            onPress={() => onToggle(code)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <View style={styles.names}>
              <Text style={styles.name}>{languageName(code)}</Text>
              {detail ? <Text style={[styles.detail, { color: sky.soft }]}>{detail}</Text> : null}
            </View>
            <View style={[styles.box, on && styles.boxOn, fixed && styles.fixed]}>
              {on ? <View style={[styles.tick, { borderColor: sky.ink }]} /> : null}
            </View>
          </Pressable>
        );
      })}
      {shown.length === 0 && <Text style={[styles.note, styles.none]}>{s.noMatch}</Text>}
    </View>
  );
}

/** For searching without diacritics. */
const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');

const styles = StyleSheet.create({
  note: { fontSize: 15, lineHeight: 22, marginTop: 10, marginBottom: 14 },
  none: { marginTop: 20 },
  row: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  pressed: { opacity: 0.6 },
  names: { flex: 1 },
  name: { fontSize: 17, fontWeight: '500' },
  detail: { fontSize: 14, marginTop: 2 },
  box: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: '#FFFFFF', borderColor: '#FFFFFF' },
  fixed: { opacity: 0.45 },
  tick: { width: 13, height: 7, borderLeftWidth: 2.5, borderBottomWidth: 2.5, transform: [{ rotate: '-45deg' }], marginTop: -3 },
});
