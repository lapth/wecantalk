import {
  Canvas,
  Circle,
  Group,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  RoundedRect,
  usePathValue,
  vec,
  type SkPathBuilder,
} from '@shopify/react-native-skia';
import { memo } from 'react';
import { StyleSheet } from 'react-native';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import type { Sky } from '../sky';
import { heightAt, pointX, SCENE_WIDTH, SURFACE, type Tide } from './useTide';

/** The sun's middle when the sea is calm. */
export const ORB = { x: SCENE_WIDTH / 2, y: 416, radius: 54 };

export type OrbIcon = 'microphone' | 'stop' | 'wait';

type Props = {
  width: number;
  height: number;
  /** The sea's surface on the screen. */
  surface: number;
  sky: Sky;
  tide: Tide;
  icon: OrbIcon;
  pressed: SharedValue<number>;
};

const STARS = [
  [40, 34, 1.3, 0.8], [98, 22, 0.9, 0.6], [150, 44, 1.3, 0.7], [232, 26, 1, 0.7], [300, 40, 1.5, 0.9], [352, 20, 1, 0.6],
  [60, 292, 1, 0.5], [338, 268, 1.3, 0.7], [250, 300, 0.9, 0.5], [124, 320, 1, 0.4],
];
const CLOUD = 'M0 20C2 10 14 8 20 12C24 0 44 -2 50 10C58 4 74 8 76 20Z';
const CLOUDS = [[14, 300, 1.15, 0.42], [286, 322, 0.95, 0.5], [242, 282, 0.6, 0.32]];
const FAR =
  'M0 436C34 420 48 394 74 397C96 400 104 420 128 428C150 436 160 446 178 480H0Z M390 424C360 412 346 384 318 387C292 391 284 420 262 430C240 440 226 452 212 480H390Z';
const NEAR =
  'M0 452C20 440 40 430 58 436C82 444 98 462 132 480H0Z M390 448C366 432 352 422 334 429C308 438 292 460 256 480H390Z';
const BOAT = 'M0 0H30L25 8H6Z M14 -3V-34L30 -3Z M11 -3V-26L1 -3Z';
const BOAT_X = 318;
const GLINTS = [[140, 482, 110, 4, 0.75], [156, 496, 84, 4, 0.55], [148, 511, 96, 3, 0.38], [172, 526, 50, 3, 0.28], [162, 541, 66, 3, 0.18]];
// Drawn for a scene that ends at 844.
const BED = 'M0 844V806C40 792 78 812 126 818C190 826 250 822 300 810C336 800 366 800 390 806V844Z';
const KELP = [[12, 62, 3], [24, 46, -3], [38, 36, 4], [338, 44, -4], [356, 92, 3], [374, 64, -2]]
  .map(([x, h, d]) => `M${x} 844C${x - 9} ${844 - h / 3} ${x + 10} ${844 - (h * 2) / 3} ${x + d} ${844 - h}`)
  .join('');

/** The whole picture. The sun is the record button; the touch target lies over it in RecordButton. */
export const Scene = memo(function Scene({ width, height, surface, sky, tide, icon, pressed }: Props) {
  const scale = width / SCENE_WIDTH;
  const top = SURFACE - surface / scale;
  const bottom = SURFACE + (height - surface) / scale;
  const { time, listening, front, back, lift } = tide;

  const frontWater = usePathValue((path) => {
    'worklet';
    trace(path, front.get());
    path.lineTo(SCENE_WIDTH + 20, bottom).lineTo(-20, bottom).close();
  });
  const backWater = usePathValue((path) => {
    'worklet';
    trace(path, back.get());
    path.lineTo(SCENE_WIDTH + 20, SURFACE + 60).lineTo(-20, SURFACE + 60).close();
  });
  const crest = usePathValue((path) => {
    'worklet';
    trace(path, front.get());
  });

  const risen = useDerivedValue(() => [{ translateY: -lift.get() }]);
  const orb = useDerivedValue(() => [{ scale: 1 - 0.07 * pressed.get() }]);
  const boat = useDerivedValue(() => [
    { translateX: BOAT_X },
    { translateY: SURFACE - 6 - heightAt(front.get(), BOAT_X + 15) },
    { rotate: 0.007 * (heightAt(front.get(), BOAT_X - 12) - heightAt(front.get(), BOAT_X + 42)) },
  ]);
  const drift = useDerivedValue(() => [{ translateX: 10 * Math.sin(time.get() / 9) }]);
  const turning = useDerivedValue(() => [{ rotate: time.get() * 6 }]);
  const center = vec(ORB.x, ORB.y);

  return (
    <Canvas style={StyleSheet.absoluteFill}>
      <Group transform={[{ translateY: surface - SURFACE * scale }, { scale }]}>
        <Rect x={0} y={top} width={SCENE_WIDTH} height={SURFACE + 40 - top}>
          <LinearGradient
            start={vec(0, top)}
            end={vec(0, SURFACE + 38)}
            colors={sky.sky}
            positions={[0, 0.36, 0.62, 0.84, 1]}
          />
        </Rect>
        {sky.stars > 0 &&
          STARS.map(([x, y, r, opacity]) => (
            // The high ones keep their distance to the top of the screen.
            <Circle key={x} cx={x} cy={y < 100 ? top + y : y} r={r} color="white" opacity={opacity * sky.stars} />
          ))}
        <Group transform={drift}>
          {CLOUDS.map(([x, y, size, opacity]) => (
            <Path
              key={x}
              path={CLOUD}
              color={sky.cloud}
              opacity={opacity}
              transform={[{ translateX: x }, { translateY: y }, { scale: size }]}
            />
          ))}
        </Group>

        <Group transform={risen}>
          <Circle c={center} r={185}>
            <RadialGradient c={center} r={185} colors={[`${sky.glow}F2`, `${sky.glow}00`]} />
          </Circle>
        </Group>
        <Path path={FAR} color={sky.far} />
        <Path path={NEAR} color={sky.near} />
        <Path path={backWater} color={sky.back} opacity={0.8} />

        <Group transform={risen}>
          {[0, 1, 2].map((ring) => (
            <Halo key={ring} offset={ring / 3} color={sky.glow} time={time} listening={listening} />
          ))}
          <Group transform={orb} origin={center}>
            <Circle c={center} r={ORB.radius + 22}>
              <RadialGradient
                c={center}
                r={ORB.radius + 22}
                colors={[`${sky.glow}FF`, `${sky.glow}B0`, `${sky.glow}00`]}
                positions={[0, 0.7, 1]}
              />
            </Circle>
            <Circle c={center} r={ORB.radius}>
              <RadialGradient
                c={vec(ORB.x - 11, ORB.y - 22)}
                r={ORB.radius * 1.6}
                colors={sky.orb}
                positions={[0, 0.48, 1]}
              />
            </Circle>
            <Group transform={[{ translateX: ORB.x }, { translateY: ORB.y }]}>
              {icon === 'microphone' && (
                <Group transform={[{ scale: 40 / 24 }, { translateX: -12 }, { translateY: -12.45 }]}>
                  <RoundedRect x={9} y={3} width={6} height={11} r={3} color={sky.ink} />
                  <Path
                    path="M5.5 11.5A6.5 6.5 0 0 0 18.5 11.5M12 18V21"
                    style="stroke"
                    strokeWidth={1.8}
                    strokeCap="round"
                    color={sky.ink}
                  />
                </Group>
              )}
              {icon === 'stop' && <RoundedRect x={-11} y={-11} width={22} height={22} r={6} color={sky.ink} />}
              {icon === 'wait' && (
                <Group transform={turning}>
                  <Path
                    path="M0 -14A14 14 0 1 1 -13 -5"
                    style="stroke"
                    strokeWidth={4}
                    strokeCap="round"
                    color={sky.ink}
                  />
                </Group>
              )}
            </Group>
          </Group>
        </Group>

        <Path path={BOAT} color={sky.bed} opacity={0.85} transform={boat} />
        <Path path={frontWater}>
          <LinearGradient
            start={vec(0, SURFACE - 60)}
            end={vec(0, bottom)}
            colors={sky.sea}
            positions={[0, 0.24, 0.5, 1]}
          />
        </Path>
        <Path path={`M196 470L120 ${bottom}H40Z M206 470L300 ${bottom}H238Z`} color="white" opacity={0.045} />
        {GLINTS.map(([x, y, w, h, opacity]) => (
          <RoundedRect key={y} x={x} y={y} width={w} height={h} r={h / 2} color={sky.crest} opacity={opacity} />
        ))}
        <Path path={crest} style="stroke" strokeWidth={2.5} strokeCap="round" color={sky.crest} />
        <Group transform={[{ translateY: bottom - 844 }]} color={sky.bed}>
          <Path path={BED} />
          <Path path={KELP} style="stroke" strokeWidth={5} strokeCap="round" />
        </Group>
      </Group>
    </Canvas>
  );
});

type HaloProps = { offset: number; color: string; time: SharedValue<number>; listening: SharedValue<number> };

/** A ring that leaves the sun while the app listens. */
function Halo({ offset, color, time, listening }: HaloProps) {
  const progress = useDerivedValue(() => (time.get() / 2.4 + offset) % 1);
  const radius = useDerivedValue(() => 60 + 98 * progress.get());
  const opacity = useDerivedValue(() => 0.75 * (1 - progress.get()) * listening.get());
  return <Circle cx={ORB.x} cy={ORB.y} r={radius} style="stroke" strokeWidth={2} color={color} opacity={opacity} />;
}

/** A smooth line through the wave's points. */
function trace(path: SkPathBuilder, heights: number[]) {
  'worklet';
  path.moveTo(pointX(0), SURFACE - heights[0]);
  for (let i = 1; i < heights.length - 1; i++) {
    const x = pointX(i);
    const y = SURFACE - heights[i];
    path.quadTo(x, y, (x + pointX(i + 1)) / 2, (y + SURFACE - heights[i + 1]) / 2);
  }
  path.lineTo(pointX(heights.length - 1), SURFACE - heights[heights.length - 1]);
}
