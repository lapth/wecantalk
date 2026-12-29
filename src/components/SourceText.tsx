import { useEffect, useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';

import { useI18n } from '../i18n';
import type { Sky } from '../sky';
import { glass, Icon, readingStyle } from './ui';

type Props = {
  text: string;
  maxHeight: number;
  sky: Sky;
  /** Called when the user is done, only if the text is different. */
  onChange: (text: string) => void;
};

/** What was heard, for the user to correct. */
export function SourceText({ text, maxHeight, sky, onChange }: Props) {
  const { s } = useI18n();
  const input = useRef<TextInputInstance>(null);
  const [draft, setDraft] = useState(text);
  const [editing, setEditing] = useState(false);

  // Android's back button hides the keyboard but leaves the field focused.
  useEffect(() => {
    const subscription = Keyboard.addListener('keyboardDidHide', () => input.current?.blur());
    return () => subscription.remove();
  }, []);

  const finish = () => {
    setEditing(false);
    const next = draft.trim();
    setDraft(next);
    if (next !== text) onChange(next);
  };

  return (
    <View style={styles.row}>
      <TextInput
        ref={input}
        value={draft}
        onChangeText={setDraft}
        onFocus={() => setEditing(true)}
        onBlur={finish}
        multiline
        submitBehavior="blurAndSubmit"
        returnKeyType="done"
        accessibilityLabel={s.sourceText}
        maxFontSizeMultiplier={1.3}
        cursorColor={sky.orb[1]}
        selectionColor={`${sky.orb[1]}80`}
        underlineColorAndroid="transparent"
        style={[readingStyle(draft.length), styles.input, { maxHeight }]}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={editing ? s.finishEditing : s.edit}
        hitSlop={4}
        onPress={() => (editing ? input.current?.blur() : input.current?.focus())}
        style={[styles.button, editing && { backgroundColor: sky.orb[1], borderColor: sky.orb[1] }]}>
        {editing ? (
          <Icon path="M5 12.5L10 17.5L19 7" color={sky.ink} />
        ) : (
          <Icon path="M4 20L5 15.5L16 4.5L19.5 8L8.5 19L4 20M13.5 7L17 10.5" />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  input: { flex: 1, padding: 0, textAlignVertical: 'top', fontFamily: 'Be Vietnam Pro', color: '#FFFFFF' },
  button: { ...glass, width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
