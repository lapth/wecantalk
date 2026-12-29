import { useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type ScrollViewInstance } from 'react-native';

import { useI18n } from '../i18n';
import { CLAUDE_MODELS, type ClaudeConfig } from '../settings';
import type { Sky } from '../sky';
import { UI_LANGUAGES } from '../strings';
import { Choices, fieldStyle, GlassButton, Icon, Sheet, Text } from './ui';

/** Google's terms for ML Kit ask for these exact words. */
const GOOGLE_DISCLAIMER =
  'THIS SERVICE MAY CONTAIN TRANSLATIONS POWERED BY GOOGLE. GOOGLE DISCLAIMS ALL WARRANTIES RELATED TO THE TRANSLATIONS, EXPRESS OR IMPLIED, INCLUDING ANY WARRANTIES OF ACCURACY, RELIABILITY, AND ANY IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.';

type Props = {
  visible: boolean;
  onClose: () => void;
  sky: Sky;
  claude: ClaudeConfig;
  onClaudeChange: (claude: ClaudeConfig) => Promise<void>;
};

export function SettingsSheet({ visible, onClose, sky, claude, onClaudeChange }: Props) {
  const { s, uiLanguage, setUiLanguage } = useI18n();
  const [failed, setFailed] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const save = async (next: ClaudeConfig) => {
    try {
      await onClaudeChange(next);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };
  const soft = { color: sky.soft };

  return (
    <Sheet title={s.settingsTitle} visible={visible} onClose={onClose} scroll={scroll} sky={sky}>
      <Text style={[styles.label, soft]}>{s.uiLanguage}</Text>
      <Choices options={UI_LANGUAGES} selected={uiLanguage} onSelect={setUiLanguage} ink={sky.ink} />
      <Text style={[styles.label, soft]}>{s.engine}</Text>
      <Text style={[styles.intro, soft]}>{claude.key ? s.engineClaude : s.engineOffline}</Text>
      <Text style={styles.fieldLabel}>{s.keyLabel}</Text>
      {claude.key ? (
        <View style={styles.keyInUse}>
          <Text style={[styles.keyText, soft]}>••••{claude.key.slice(-4)}</Text>
          <GlassButton label={s.removeKey} onPress={() => save({ ...claude, key: '' })} />
        </View>
      ) : (
        <Field sky={sky} label={s.keyLabel} placeholder="sk-ant-..." secret onSave={(key) => save({ ...claude, key })} />
      )}
      <Text style={[styles.hint, soft]}>{s.keyPrivacy}</Text>

      <Text style={[styles.fieldLabel, styles.modelLabel]}>{s.modelLabel}</Text>
      <View accessibilityRole="radiogroup" style={styles.models}>
        {CLAUDE_MODELS.map(({ id, name, kind }) => (
          <Model
            key={id}
            name={name}
            note={s.models[kind]}
            active={id === claude.model}
            ink={sky.ink}
            onPress={() => save({ ...claude, model: id })}
          />
        ))}
        {!CLAUDE_MODELS.some((m) => m.id === claude.model) && <Model name={claude.model} active ink={sky.ink} />}
        <Field sky={sky} label={s.otherModel} placeholder={s.otherModel} onSave={(model) => save({ ...claude, model })} />
      </View>
      {failed && <Text style={styles.hint}>{s.notSaved}</Text>}

      <Text style={[styles.label, soft]}>{s.about}</Text>
      <Text style={[styles.aboutText, soft]}>{s.googleNote}</Text>
      <GoogleNotice sky={sky} onOpened={() => scroll.current?.scrollToEnd()} />
    </Sheet>
  );
}

/** The last thing on the sheet, so opening it has to bring it into view. */
function GoogleNotice({ sky, onOpened }: { sky: Sky; onOpened: () => void }) {
  const { s } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={({ pressed }) => [styles.notice, pressed && { opacity: 0.6 }]}>
        <Text style={styles.noticeText}>{s.googleLegal}</Text>
        <Icon path={open ? 'M6 15L12 9L18 15' : 'M6 9L12 15L18 9'} />
      </Pressable>
      {open && (
        <Text onLayout={onOpened} style={[styles.legal, { color: sky.soft }]}>
          {GOOGLE_DISCLAIMER}
        </Text>
      )}
    </View>
  );
}

type ModelProps = { name: string; note?: string; active: boolean; ink: string; onPress?: () => void };

function Model({ name, note, active, ink, onPress }: ModelProps) {
  const color = active && { color: ink };
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: active }}
      onPress={onPress}
      style={[styles.model, active && styles.active]}>
      <Text style={[styles.modelName, color]}>{name}</Text>
      {note ? <Text style={[styles.modelNote, color]}>{note}</Text> : null}
    </Pressable>
  );
}

type FieldProps = { sky: Sky; label: string; placeholder: string; secret?: boolean; onSave: (text: string) => Promise<void> };

function Field({ sky, label, placeholder, secret, onSave }: FieldProps) {
  const { s } = useI18n();
  const [draft, setDraft] = useState('');
  const text = draft.trim();
  const save = () => onSave(text).then(() => setDraft(''));
  return (
    <View style={styles.row}>
      <TextInput
        value={draft}
        onChangeText={setDraft}
        onSubmitEditing={() => text && save()}
        placeholder={placeholder}
        placeholderTextColor={sky.soft}
        accessibilityLabel={label}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry={secret}
        style={[fieldStyle, styles.input]}
      />
      <Pressable
        accessibilityRole="button"
        disabled={!text}
        onPress={save}
        style={[styles.save, { backgroundColor: sky.orb[1] }, !text && { opacity: 0.55 }]}>
        <Text style={[styles.saveText, { color: sky.ink }]}>{s.saveKey}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { fontSize: 16, lineHeight: 24, marginBottom: 16 },
  models: { gap: 8 },
  model: {
    minHeight: 64,
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  active: { backgroundColor: '#FFFFFF', borderColor: '#FFFFFF' },
  modelName: { fontSize: 17, fontWeight: '600' },
  modelNote: { fontSize: 14 },
  keyInUse: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  keyText: { fontSize: 15 },
  label: { fontSize: 15, fontWeight: '600', marginTop: 20, marginBottom: 10 },
  fieldLabel: { fontSize: 15, fontWeight: '600', marginBottom: 8 },
  modelLabel: { marginTop: 22 },
  row: { flexDirection: 'row', gap: 8 },
  input: { flex: 1 },
  save: { height: 52, paddingHorizontal: 24, borderRadius: 18, justifyContent: 'center' },
  saveText: { fontSize: 16, fontWeight: '600' },
  aboutText: { fontSize: 14, lineHeight: 21 },
  notice: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 4 },
  noticeText: { flexShrink: 1, fontSize: 14, fontWeight: '600' },
  legal: { fontSize: 12, lineHeight: 18 },
  hint: { fontSize: 14, lineHeight: 21, marginTop: 12 },
});
