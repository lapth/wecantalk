import { useEffect } from 'react';
import {
  useDerivedValue,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnUI } from 'react-native-worklets';

import SpeechTranslator from '../../modules/speech-translator';
import type { Phase } from '../useTranslator';

/** The scene is drawn 390 wide and scaled to the screen; the sea's surface is at SURFACE. */
export const SCENE_WIDTH = 390;
export const SURFACE = 462;

const STEP = 10;
const POINTS = SCENE_WIDTH / STEP + 3;
const NOW_X = 205; // speech enters the wave here, under the sun, and moves left
const SPEED = 62; // per second
const LEVEL_EVERY = 0.1; // seconds between onLevel events
const SHAPE = 24;
const IDLE_SECONDS = 30;

// Worklets are not hoisted: each must come after the ones it calls.

/** The value between two samples, eased so that the wave has round tops. */
function at(values: number[], index: number): number {
  'worklet';
  if (values.length === 0) return 0;
  const i = Math.max(0, index);
  const before = Math.floor(i);
  if (before >= values.length) return 0;
  const f = i - before;
  const ease = f * f * (3 - 2 * f);
  return values[before] * (1 - ease) + (values[before + 1] ?? 0) * ease;
}

export function heightAt(heights: number[], x: number): number {
  'worklet';
  return at(heights, x / STEP + 1);
}

export function pointX(index: number): number {
  'worklet';
  return (index - 1) * STEP;
}

/**
 * The water level. While recording it is the voice of the last few seconds; when there is a
 * translation it rests in the shape of the whole recording.
 */
export function useTide(phase: Phase, settled: boolean) {
  const recording = phase === 'recording';
  const reducedMotion = useReducedMotion();
  const swell = reducedMotion ? 0 : 1;

  const time = useSharedValue(0);
  const skipped = useSharedValue(0);
  const recent = useSharedValue<number[]>([]); // newest first
  const heardAt = useSharedValue(0);
  const loudness = useSharedValue<number[]>([]); // the whole recording
  const shape = useSharedValue<number[]>([]);
  const listening = useSharedValue(0);
  const resting = useSharedValue(0);

  const frames = useFrameCallback(({ timeSincePreviousFrame }) => {
    const elapsed = skipped.get() + Math.min(timeSincePreviousFrame ?? 16, 100) / 1000;
    // The calm sea needs only half the frames.
    if (listening.get() === 0 && elapsed < 0.03) {
      skipped.set(elapsed);
      return;
    }
    skipped.set(0);
    time.set(time.get() + elapsed);
  }, false);

  // Drawing uses battery, so the sea stops moving when nothing happens.
  useEffect(() => {
    frames.setActive(true);
    if (phase !== 'idle') return;
    const timer = setTimeout(() => frames.setActive(false), settled ? 1500 : IDLE_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [frames, phase, settled]);

  useEffect(() => {
    resting.set(withTiming(settled ? 1 : 0, { duration: 900 }));
  }, [resting, settled]);

  useEffect(() => {
    if (!recording) return;
    scheduleOnUI(() => {
      'worklet';
      recent.set([]);
      loudness.set([]);
      heardAt.set(time.get());
    });
    listening.set(withTiming(1, { duration: 300 }));

    const hear = (level: number) => {
      'worklet';
      const smooth = 0.35 * (recent.get()[0] ?? 0) + 0.65 * Math.pow(level, 0.7);
      recent.set([smooth, ...recent.get().slice(0, 44)]);
      heardAt.set(time.get());
      let all = [...loudness.get(), smooth];
      if (all.length > 1200) all = all.filter((_, i) => i % 2 === 0);
      loudness.set(all);
    };
    const subscription = SpeechTranslator.addListener('onLevel', ({ level }) => scheduleOnUI(hear, level));
    return () => {
      subscription.remove();
      listening.set(withTiming(0, { duration: 600 }));
      scheduleOnUI(() => {
        'worklet';
        shape.set(summarize(loudness.get()));
      });
    };
  }, [recording, time, recent, heardAt, loudness, shape, listening]);

  const heights = (back: number) => {
    'worklet';
    const t = time.get();
    const on = listening.get();
    const rest = resting.get();
    const calm = swell * (1 - 0.6 * rest) * (1 - 0.5 * on);
    const late = t - heardAt.get();
    const result: number[] = [];
    for (let i = 0; i < POINTS; i++) {
      const x = (i - 1) * STEP;
      let y = calm * (5 * Math.sin(x / 46 + t * 1.3 + 2 * back) + 3 * Math.sin(x / 27 - t + back)) + 12 * back;
      if (on > 0) {
        const age = Math.max(0, NOW_X - x) / SPEED;
        // One event behind, so that there is always a next level to move towards.
        const level = at(recent.get(), (age + LEVEL_EVERY - late) / LEVEL_EVERY);
        const ahead = x > NOW_X ? Math.exp((NOW_X - x) / 34) : 1;
        y += on * level * ahead * (66 - 16 * back);
      }
      if (rest > 0) {
        const place = (x / SCENE_WIDTH) * (SHAPE - 1) + 1.2 * back;
        y += rest * 44 * at(shape.get(), place) * Math.max(0, Math.sin((Math.PI * x) / SCENE_WIDTH));
      }
      result.push(y);
    }
    return result;
  };

  const front = useDerivedValue(() => heights(0));
  const back = useDerivedValue(() => heights(1));
  /** How far the sun is lifted. */
  const lift = useDerivedValue(() => 0.62 * heightAt(front.get(), SCENE_WIDTH / 2));

  return { time, listening, front, back, lift };
}

export type Tide = ReturnType<typeof useTide>;

/** The recording's loudness in SHAPE parts, the loudest being 1. */
function summarize(levels: number[]): number[] {
  'worklet';
  const parts = Array.from({ length: SHAPE }, (_, i) => {
    const from = Math.floor((i * levels.length) / SHAPE);
    const part = levels.slice(from, Math.max(from + 1, Math.floor(((i + 1) * levels.length) / SHAPE)));
    return part.length ? part.reduce((sum, level) => sum + level, 0) / part.length : 0;
  });
  const loudest = Math.max(...parts, 0.05);
  return parts.map((part) => part / loudest);
}
