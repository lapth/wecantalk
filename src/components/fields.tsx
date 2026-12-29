import { useState } from 'react';
import { Pressable, StyleSheet, Switch, TextInput, View } from 'react-native';

import { useI18n } from '../i18n';
import type { Sky } from '../sky';
import { fieldStyle, glass, GlassButton, Icon, Text } from './ui';

type KeyFieldProps = {
  sky: Sky;
  label: string;
  /** What a key looks like. */
  placeholder: string;
  /** Where the key and the text go. */
  note: string;
  value: string;
  onSave: (key: string) => Promise<void>;
};

/** An API key: entered once, then only its end is shown. */
export function KeyField({ sky, label, placeholder, note, value, onSave }: KeyFieldProps) {
  const { s } = useI18n();
  const soft = { color: sky.soft };
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      {value ? (
        <View style={styles.keyInUse}>
          <Text style={[styles.keyText, soft]}>••••{value.slice(-4)}</Text>
          <GlassButton label={s.removeKey} onPress={() => onSave('')} />
        </View>
      ) : (
        <Field sky={sky} label={label} placeholder={placeholder} secret onSave={onSave} />
      )}
      <Text style={[styles.note, soft]}>{note}</Text>
    </View>
  );
}

type SuggestionsProps = {
  sky: Sky;
  label: string;
  options: { id: string; name: string; note: string }[];
  selected: string;
  /** For the field that takes any other ID. */
  otherLabel: string;
  onSelect: (id: string) => Promise<void>;
};

/** Suggested IDs, and a field for any other. */
export function Suggestions({ sky, label, options, selected, otherLabel, onSelect }: SuggestionsProps) {
  return (
    <View style={styles.suggestions}>
      <Text style={styles.label}>{label}</Text>
      <View accessibilityRole="radiogroup" style={styles.cards}>
        {options.map(({ id, name, note }) => (
          <Card key={id} name={name} note={note} active={id === selected} ink={sky.ink} onPress={() => onSelect(id)} />
        ))}
        {!options.some((option) => option.id === selected) && <Card name={selected} active ink={sky.ink} />}
        <Field sky={sky} label={otherLabel} placeholder={otherLabel} onSave={onSelect} />
      </View>
    </View>
  );
}

type CardProps = { name: string; note?: string; active: boolean; ink: string; onPress?: () => void };

function Card({ name, note, active, ink, onPress }: CardProps) {
  const color = active && { color: ink };
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: active }}
      onPress={onPress}
      style={[styles.card, active && styles.active]}>
      <Text style={[styles.cardName, color]}>{name}</Text>
      {note ? <Text style={[styles.cardNote, color]}>{note}</Text> : null}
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

type StepperProps = {
  sky: Sky;
  label: string;
  note?: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
};

/** A number that goes up and down by 0.05. */
export function Stepper({ sky, label, note, value, min = 0, max = 1, onChange }: StepperProps) {
  const { s } = useI18n();
  const step = (by: number) => Math.min(max, Math.max(min, Math.round((value + by) * 100) / 100));
  const button = (name: string, by: number, path: string) => {
    const disabled = step(by) === value;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={name}
        disabled={disabled}
        onPress={() => onChange(step(by))}
        style={({ pressed }) => [styles.step, disabled && { opacity: 0.4 }, pressed && { opacity: 0.6 }]}>
        <Icon path={path} />
      </Pressable>
    );
  };
  return (
    <View style={styles.stepper}>
      <View style={styles.stepperText}>
        <Text style={styles.stepperLabel}>{label}</Text>
        {note ? <Text style={[styles.cardNote, { color: sky.soft }]}>{note}</Text> : null}
      </View>
      {button(s.less(label), -0.05, 'M6 12H18')}
      <Text accessibilityLiveRegion="polite" style={styles.value}>
        {value.toFixed(2)}
      </Text>
      {button(s.more(label), 0.05, 'M6 12H18M12 6V18')}
    </View>
  );
}

type ToggleProps = { sky: Sky; label: string; note: string; value: boolean; onChange: (value: boolean) => void };

/** On or off; the whole row can be tapped. */
export function Toggle({ sky, label, note, value, onChange }: ToggleProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={`${label}. ${note}`}
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      style={styles.toggle}>
      <View style={styles.stepperText}>
        <Text style={styles.stepperLabel}>{label}</Text>
        <Text style={[styles.cardNote, { color: sky.soft }]}>{note}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        thumbColor="#FFFFFF"
        trackColor={{ false: 'rgba(255,255,255,0.28)', true: sky.orb[2] }}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  toggle: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12 },
  label: { fontSize: 15, fontWeight: '600', marginBottom: 8 },
  note: { fontSize: 14, lineHeight: 21, marginTop: 12 },
  keyInUse: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  keyText: { fontSize: 15 },
  suggestions: { marginTop: 22 },
  cards: { gap: 8 },
  card: {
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
  cardName: { fontSize: 17, fontWeight: '600' },
  cardNote: { fontSize: 14 },
  row: { flexDirection: 'row', gap: 8 },
  input: { flex: 1 },
  save: { height: 52, paddingHorizontal: 24, borderRadius: 18, justifyContent: 'center' },
  saveText: { fontSize: 16, fontWeight: '600' },
  stepper: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 },
  stepperText: { flex: 1, gap: 2 },
  stepperLabel: { fontSize: 16, fontWeight: '600' },
  step: { ...glass, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  value: { width: 48, textAlign: 'center', fontSize: 16, fontWeight: '600', fontVariant: ['tabular-nums'] },
});
