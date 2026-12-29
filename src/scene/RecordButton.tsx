import { Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, withTiming, type SharedValue } from 'react-native-reanimated';

import { useI18n } from '../i18n';
import type { Phase } from '../useTranslator';
import { ORB } from './Scene';
import { SCENE_WIDTH, SURFACE, type Tide } from './useTide';

type Props = {
  width: number;
  surface: number;
  tide: Tide;
  pressed: SharedValue<number>;
  phase: Phase;
  disabled: boolean;
  onPress: () => void;
};

/** The touch target over the sun that Scene draws. */
export function RecordButton({ width, surface, tide, pressed, phase, disabled, onPress }: Props) {
  const { s } = useI18n();
  const scale = width / SCENE_WIDTH;
  const size = 2 * ORB.radius * scale;
  const { lift } = tide;
  const follow = useAnimatedStyle(() => ({ transform: [{ translateY: -lift.get() * scale }] }));
  const busy = phase === 'starting' || phase === 'finishing';

  return (
    <Animated.View
      style={[
        styles.box,
        { width: size, height: size, left: (width - size) / 2, top: surface + (ORB.y - SURFACE) * scale - size / 2 },
        follow,
      ]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={phase === 'recording' ? s.stop : s.start}
        accessibilityState={{ disabled: disabled || busy, busy }}
        disabled={disabled || busy}
        onPressIn={() => pressed.set(withTiming(1, { duration: 90 }))}
        onPressOut={() => pressed.set(withTiming(0, { duration: 180 }))}
        onPress={onPress}
        style={styles.fill}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute' },
  fill: { flex: 1 },
});
