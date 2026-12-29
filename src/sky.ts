import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** The colours of one time of day. Gradients run from top to bottom. */
export type Sky = {
  sky: string[];
  sea: string[];
  /** The sun, or the moon at night: highlight, body, shade. */
  orb: string[];
  glow: string;
  far: string;
  near: string;
  /** The wave behind the front one. */
  back: string;
  crest: string;
  bed: string;
  cloud: string;
  /** Opacity of the stars. */
  stars: number;
  sheet: string;
  /** On the orb and on selected (white) controls. */
  ink: string;
  /** Secondary text on the sea. */
  soft: string;
};

const DAWN: Sky = {
  sky: ['#26356F', '#5D5C9E', '#B9788F', '#F7B48F', '#FFE3B3'],
  sea: ['#8D7BA6', '#3F6A94', '#174A72', '#0A2745'],
  orb: ['#FFFDF0', '#FFE7A8', '#FFB46E'],
  glow: '#FFF0C4',
  far: '#B0789A',
  near: '#6A5488',
  back: '#C98A92',
  crest: '#FFE9C8',
  bed: '#071D36',
  cloud: '#FFD9C4',
  stars: 0,
  sheet: '#173A5E',
  ink: '#5A2A4A',
  soft: '#D5E2F2',
};

const DAY: Sky = {
  sky: ['#08458F', '#1766B3', '#3F92D2', '#92D0EA', '#E2F6F2'],
  sea: ['#25A5B4', '#0B7793', '#075373', '#042F4A'],
  orb: ['#FFFFFF', '#FFF6CF', '#FFDC7A'],
  glow: '#FFFFFF',
  far: '#6FB0C9',
  near: '#2F7F96',
  back: '#6FD0CF',
  crest: '#E9FFFB',
  bed: '#03243A',
  cloud: '#FFFFFF',
  stars: 0,
  sheet: '#0A4A6C',
  ink: '#0B4A6E',
  soft: '#CDEAF3',
};

const DUSK: Sky = {
  sky: ['#101D57', '#36408F', '#8F4F8C', '#EE7D6C', '#FFC27D'],
  sea: ['#75478A', '#30408A', '#1A2A66', '#0A1740'],
  orb: ['#FFFBE8', '#FFD98A', '#FF9D5C'],
  glow: '#FFE2AE',
  far: '#A55A88',
  near: '#54336F',
  back: '#B3627F',
  crest: '#FFD9A3',
  bed: '#07102F',
  cloud: '#D9738A',
  stars: 0.7,
  sheet: '#232F72',
  ink: '#5A2350',
  soft: '#CDD6F7',
};

const NIGHT: Sky = {
  sky: ['#030817', '#0A1A40', '#163461', '#2F5F8C', '#6D9FBD'],
  sea: ['#1F5277', '#123A62', '#0A2343', '#040E22'],
  orb: ['#FFFFFF', '#E6EEFC', '#B4C6E4'],
  glow: '#CFE6FF',
  far: '#1F4468',
  near: '#0F2946',
  back: '#2D6287',
  crest: '#D5ECFF',
  bed: '#020916',
  cloud: '#24507A',
  stars: 1,
  sheet: '#12305A',
  ink: '#17335C',
  soft: '#C3D6EC',
};

export function skyAt(hour: number): Sky {
  if (hour >= 5 && hour < 8) return DAWN;
  if (hour >= 8 && hour < 16) return DAY;
  if (hour >= 16 && hour < 19) return DUSK;
  return NIGHT;
}

/** The sky for the phone's current time. */
export function useSky(): Sky {
  const [sky, setSky] = useState(() => skyAt(new Date().getHours()));
  useEffect(() => {
    const update = () => setSky(skyAt(new Date().getHours()));
    const timer = setInterval(update, 60_000);
    const subscription = AppState.addEventListener('change', update);
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);
  return sky;
}
