import { Canvas, Fill, LinearGradient, Path, vec } from '@shopify/react-native-skia';
import { useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text as NativeText,
  View,
  type TextProps,
  type TextStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '../i18n';
import type { Sky } from '../sky';

/** Be Vietnam Pro comes in the weights 400, 500 and 600. */
export function Text({ style, ...props }: TextProps) {
  return <NativeText maxFontSizeMultiplier={1.3} {...props} style={[styles.text, style]} />;
}

type ButtonProps = { label: string; onPress: () => void; small?: boolean };

export function GlassButton({ label, onPress, small }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={small ? 6 : 0}
      onPress={onPress}
      style={({ pressed }) => [glass, styles.button, small && styles.small, pressed && styles.pressed]}>
      <Text style={[styles.buttonText, small && styles.smallText]}>{label}</Text>
    </Pressable>
  );
}

type SheetProps = { title: string; visible: boolean; onClose: () => void; full?: boolean; sky: Sky; children: ReactNode };

export function Sheet({ title, visible, onClose, full, sky, children }: SheetProps) {
  const { s } = useI18n();
  const insets = useSafeAreaInsets();
  const [height, setHeight] = useState(0);
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        <Pressable accessibilityLabel={s.close} style={styles.fill} onPress={onClose} />
        <View
          onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
          style={[styles.sheet, { backgroundColor: sky.sheet, paddingBottom: insets.bottom + 16 }, full && styles.full]}>
          <Canvas style={StyleSheet.absoluteFill}>
            <Fill>
              <LinearGradient start={vec(0, 0)} end={vec(0, height)} colors={[sky.sheet, sky.sea[3]]} />
            </Fill>
          </Canvas>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <GlassButton label={s.done} onPress={onClose} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

type SectionProps = { title: string; /** What is in use now. */ summary: string; sky: Sky; children: ReactNode };

/** Settings that stay out of the way until they are needed. */
export function Section({ title, summary, sky, children }: SectionProps) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.section}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={({ pressed }) => [styles.sectionHeader, pressed && styles.pressed]}>
        <View style={styles.sectionText}>
          <Text style={styles.sectionTitle}>{title}</Text>
          <Text style={{ fontSize: 14, color: sky.soft }}>{summary}</Text>
        </View>
        <Chevron open={open} />
      </Pressable>
      {open && <View style={styles.sectionBody}>{children}</View>}
    </View>
  );
}

export function Chevron({ open }: { open: boolean }) {
  return <Icon path={open ? 'M6 15L12 9L18 15' : 'M6 9L12 15L18 9'} />;
}

type ChoicesProps<T extends string> = {
  options: { code: T; name: string }[];
  selected: T;
  onSelect: (code: T) => void;
  ink: string;
};

/** One of a few, as pills. */
export function Choices<T extends string>({ options, selected, onSelect, ink }: ChoicesProps<T>) {
  return (
    <View style={styles.choices} accessibilityRole="radiogroup">
      {options.map(({ code, name }) => {
        const active = code === selected;
        return (
          <Pressable
            key={code}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            onPress={() => onSelect(code)}
            style={[styles.choice, active && styles.active]}>
            <Text style={[styles.choiceText, active && { color: ink }]}>{name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A line icon drawn on a 24 by 24 grid. */
export function Icon({ path, color = 'white' }: { path: string; color?: string }) {
  return (
    <Canvas style={styles.icon}>
      <Path
        path={path}
        style="stroke"
        strokeWidth={1.7}
        strokeCap="round"
        strokeJoin="round"
        color={color}
        transform={[{ scale: 20 / 24 }]}
      />
    </Canvas>
  );
}

/** For the original and the translation: smaller as the text gets longer. */
export function readingStyle(length: number): TextStyle {
  const fontSize = length > 260 ? 18 : length > 150 ? 21 : 26;
  return { fontSize, lineHeight: fontSize * 1.32, fontWeight: '500', letterSpacing: -0.3 };
}

export const fieldStyle: TextStyle = {
  height: 52,
  borderRadius: 18,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.4)',
  backgroundColor: 'rgba(0,0,0,0.22)',
  paddingHorizontal: 16,
  fontSize: 16,
  fontFamily: 'Be Vietnam Pro',
  color: '#FFFFFF',
};

export const glass = {
  backgroundColor: 'rgba(255,255,255,0.17)',
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.32)',
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  icon: { width: 20, height: 20 },
  text: { fontFamily: 'Be Vietnam Pro', color: '#FFFFFF' },
  button: { height: 44, paddingHorizontal: 18, borderRadius: 22, justifyContent: 'center' },
  buttonText: { fontSize: 16, fontWeight: '600' },
  small: { height: 34, paddingHorizontal: 14, borderRadius: 17 },
  smallText: { fontSize: 14 },
  pressed: { opacity: 0.6 },
  sheet: {
    maxHeight: '86%',
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    paddingHorizontal: 20,
    paddingTop: 20,
    overflow: 'hidden',
  },
  full: { height: '86%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  title: { flexShrink: 1, fontSize: 26, fontWeight: '600', letterSpacing: -0.5 },
  section: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.22)' },
  sectionHeader: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 12 },
  sectionText: { flex: 1, gap: 2 },
  sectionTitle: { fontSize: 17, fontWeight: '600' },
  sectionBody: { paddingTop: 4, paddingBottom: 24 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  active: { backgroundColor: '#FFFFFF', borderColor: '#FFFFFF' },
  choiceText: { fontSize: 16, fontWeight: '500' },
});
