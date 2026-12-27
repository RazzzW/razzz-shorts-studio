import rawWords from '../words.json';

export type V3 = [number, number, number];

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export type WordTiming = { w: string; s: number; e: number };

// Keep narration up through the final scripted word ("water." at 59.06 s),
// filtering out trailing ASR artifacts from words.json.
const CUTOFF_TIME = 59.07;
export const WORDS: WordTiming[] = (rawWords as WordTiming[]).filter(
  (item) => item.s < CUTOFF_TIME && item.e <= CUTOFF_TIME,
);

export const END_TIME = 60.2;
export const DURATION_FRAMES = Math.round(END_TIME * FPS);

export type ShotId =
  | 'hook-sponge'
  | 'hook-warren'
  | 'alley-wide'
  | 'constable-follow'
  | 'apron-macro'
  | 'chalk-crawl'
  | 'standoff-ots'
  | 'watch-decision'
  | 'crowd-crane'
  | 'sponge-wipe'
  | 'notebooks'
  | 'closer-fog';

export type Palette = {
  id: 'discovery' | 'standoff' | 'erasure' | 'closer';
  skyTop: string;
  skyHorizon: string;
  fog: string;
  fogNear: number;
  fogFar: number;
  amb: string;
  ambI: number;
  hemiSky: string;
  hemiGround: string;
  hemiI: number;
  lanternCol: string;
  lanternI: number;
  level: number;
  bloom: number;
  expo: number;
};

export const PALETTES: Record<Palette['id'], Palette> = {
  // 0-18 s: Cold indigo night fog with isolated warm amber gas lamps
  discovery: {
    id: 'discovery',
    skyTop: '#0F1329',
    skyHorizon: '#2A2346',
    fog: '#191B36',
    fogNear: 5,
    fogFar: 26,
    amb: '#5E60B8',
    ambI: 0.08,
    hemiSky: '#3A408A',
    hemiGround: '#1E1533',
    hemiI: 0.72,
    lanternCol: '#FFAE42',
    lanternI: 18,
    level: 1.45,
    bloom: 0.45,
    expo: 1.05,
  },
  // 18-41 s: Richer amber pools tightening around doorway, deep violet shadows
  standoff: {
    id: 'standoff',
    skyTop: '#141530',
    skyHorizon: '#3B2848',
    fog: '#1F1B3A',
    fogNear: 4.5,
    fogFar: 24,
    amb: '#6C64C4',
    ambI: 0.09,
    hemiSky: '#433F8F',
    hemiGround: '#241438',
    hemiI: 0.78,
    lanternCol: '#FF9E2C',
    lanternI: 22,
    level: 1.55,
    bloom: 0.48,
    expo: 1.05,
  },
  // 41-56 s: Cooler pre-dawn slate-blue creeping into the alley
  erasure: {
    id: 'erasure',
    skyTop: '#1E2A4A',
    skyHorizon: '#525A82',
    fog: '#2A3154',
    fogNear: 5,
    fogFar: 28,
    amb: '#7582C8',
    ambI: 0.11,
    hemiSky: '#5664A8',
    hemiGround: '#221C3E',
    hemiI: 0.92,
    lanternCol: '#F29F3D',
    lanternI: 12,
    level: 1.35,
    bloom: 0.36,
    expo: 1.02,
  },
  // 56-60.2 s: Cold dawn fog washing over the empty brick wall
  closer: {
    id: 'closer',
    skyTop: '#293556',
    skyHorizon: '#636B8F',
    fog: '#353D61',
    fogNear: 4,
    fogFar: 22,
    amb: '#7C86C4',
    ambI: 0.12,
    hemiSky: '#6371B0',
    hemiGround: '#241D3D',
    hemiI: 0.98,
    lanternCol: '#E8902E',
    lanternI: 6.5,
    level: 1.25,
    bloom: 0.32,
    expo: 0.98,
  },
};

export const paletteAt = (t: number): Palette => {
  if (t < 18.0) return PALETTES.discovery;
  if (t < 41.0) return PALETTES.standoff;
  if (t < 56.0) return PALETTES.erasure;
  return PALETTES.closer;
};

export const shotAt = (t: number): ShotId => {
  if (t < 2.5) return 'hook-sponge';
  if (t < 5.0) return 'hook-warren';
  if (t < 11.0) return 'alley-wide';
  if (t < 18.0) return 'constable-follow';
  if (t < 21.5) return 'apron-macro';
  if (t < 25.0) return 'chalk-crawl';
  if (t < 33.0) return 'standoff-ots';
  if (t < 41.0) return 'watch-decision';
  if (t < 47.5) return 'crowd-crane';
  if (t < 51.0) return 'sponge-wipe';
  if (t < 56.0) return 'notebooks';
  return 'closer-fog';
};

export type CamKey = {
  t: number;
  pos: V3;
  look: V3;
  fov: number;
  fd: number;
  ap: number;
  roll?: number;
  cut?: boolean;
};

// Monotone cubic interpolation helpers for smooth, overshoot-free camera motion
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const easeInOut = (x: number) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerp3 = (a: V3, b: V3, u: number): V3 => [
  lerp(a[0], b[0], u),
  lerp(a[1], b[1], u),
  lerp(a[2], b[2], u),
];

export const CAM_KEYS: CamKey[] = [
  // Shot 1: 0.0-2.5 s - Low macro on wet sponge pressing into chalked brick -> pull-back
  { t: 0.0, pos: [0.32, 1.56, 1.15], look: [0.02, 1.56, -0.05], fov: 56, fd: 1.2, ap: 14, roll: 0.01 },
  { t: 2.48, pos: [0.68, 1.48, 2.35], look: [-0.08, 1.44, 0.05], fov: 62, fd: 2.25, ap: 12, roll: -0.015 },

  // Shot 2: 2.5-5.0 s - Tight low-angle medium on Warren's face -> slight Dutch tilt push-in
  { t: 2.5, pos: [-0.72, 1.22, 2.15], look: [-0.28, 1.42, 0.55], fov: 58, fd: 1.65, ap: 15, roll: -0.03, cut: true },
  { t: 4.98, pos: [-0.54, 1.26, 1.62], look: [-0.28, 1.44, 0.55], fov: 54, fd: 1.1, ap: 16, roll: -0.055 },

  // Shot 3: 5.0-11.0 s - Wide low glide down wet Goulston Street, 0.8 m off cobblestones
  { t: 5.0, pos: [1.35, 0.82, 8.8], look: [-0.2, 1.15, -1.5], fov: 68, fd: 6.5, ap: 8.5, roll: 0, cut: true },
  { t: 10.98, pos: [0.75, 0.86, 4.6], look: [-0.1, 1.2, -0.8], fov: 66, fd: 4.2, ap: 9.0, roll: 0 },

  // Shot 4: 11.0-18.0 s - Follow behind PC Alfred Long turning into archway
  { t: 11.0, pos: [-1.4, 1.18, 5.2], look: [0.25, 1.15, 1.2], fov: 64, fd: 3.4, ap: 10.5, roll: 0, cut: true },
  { t: 17.98, pos: [-0.88, 1.12, 2.8], look: [0.08, 1.05, 0.05], fov: 60, fd: 2.5, ap: 11.5, roll: 0.01 },

  // Shot 5: 18.0-21.5 s - Macro downward tilt onto threshold apron scrap
  { t: 18.0, pos: [0.48, 0.72, 1.35], look: [0.05, 0.16, 0.12], fov: 54, fd: 1.28, ap: 15, roll: 0, cut: true },
  { t: 21.48, pos: [0.18, 0.56, 1.08], look: [0.0, 0.16, 0.12], fov: 52, fd: 1.02, ap: 16, roll: -0.01 },

  // Shot 6: 21.5-25.0 s - Tight slow crawl across white chalk letters on black brick
  { t: 21.5, pos: [-0.62, 1.66, 1.32], look: [-0.52, 1.66, -0.05], fov: 52, fd: 1.36, ap: 13, roll: 0, cut: true },
  { t: 24.98, pos: [0.58, 1.64, 1.28], look: [0.48, 1.64, -0.05], fov: 52, fd: 1.32, ap: 13, roll: 0 },

  // Shot 7: 25.0-33.0 s - Over-the-shoulder of City Detective holding tripod camera -> Warren strides in
  { t: 25.0, pos: [-1.62, 1.36, 3.05], look: [0.08, 1.28, 0.75], fov: 62, fd: 2.6, ap: 11, roll: 0, cut: true },
  { t: 32.98, pos: [-1.18, 1.32, 2.55], look: [-0.15, 1.34, 0.65], fov: 58, fd: 2.05, ap: 12, roll: 0 },

  // Shot 8: 33.0-41.0 s - Slow push-in on Warren's decision (pocket watch 5:30 visible)
  { t: 33.0, pos: [0.85, 1.38, 2.55], look: [-0.25, 1.36, 0.6], fov: 58, fd: 2.15, ap: 12.5, roll: 0, cut: true },
  { t: 37.2, pos: [0.52, 1.4, 2.0], look: [-0.25, 1.38, 0.6], fov: 55, fd: 1.62, ap: 14, roll: 0 },
  { t: 40.98, pos: [1.9, 1.45, 5.4], look: [1.25, 1.25, 2.8], fov: 62, fd: 3.1, ap: 11, roll: 0, cut: true },

  // Shot 9: 41.0-47.5 s - Low wide crane lift showing tense crowd vs lone doorway
  { t: 41.0, pos: [2.1, 1.05, 7.6], look: [0.25, 1.2, 0.8], fov: 68, fd: 6.2, ap: 9, roll: 0, cut: true },
  { t: 47.48, pos: [1.65, 2.75, 6.2], look: [0.05, 1.25, 0.25], fov: 66, fd: 5.8, ap: 8.5, roll: 0 },

  // Shot 10: 47.5-51.0 s - Tight close-up on wet sponge wiping straight across chalk
  { t: 47.5, pos: [0.28, 1.56, 1.52], look: [-0.04, 1.58, -0.02], fov: 54, fd: 1.54, ap: 14, roll: 0, cut: true },
  { t: 50.98, pos: [0.46, 1.5, 2.15], look: [-0.08, 1.52, 0.02], fov: 58, fd: 2.12, ap: 12, roll: 0 },

  // Shot 11: 51.0-56.0 s - Two constables writing in notebooks (side-by-side)
  { t: 51.0, pos: [0.05, 1.48, 3.1], look: [0.05, 1.22, 1.05], fov: 60, fd: 2.1, ap: 12, roll: 0, cut: true },
  { t: 55.98, pos: [0.12, 1.52, 3.75], look: [0.05, 1.2, 1.05], fov: 62, fd: 2.75, ap: 10.5, roll: 0 },

  // Shot 12: 56.0-60.2 s - Slow crane pull-back down empty alley, dripping into iron grate
  { t: 56.0, pos: [0.22, 1.38, 2.85], look: [0.0, 1.28, -0.05], fov: 62, fd: 2.9, ap: 10, roll: 0, cut: true },
  { t: 60.2, pos: [0.65, 2.05, 7.6], look: [0.0, 1.22, -0.05], fov: 66, fd: 7.4, ap: 8.5, roll: 0 },
];

export const camAt = (t: number): CamKey => {
  const clamped = Math.max(0, Math.min(END_TIME, t));
  let a = CAM_KEYS[0];
  let b = CAM_KEYS[CAM_KEYS.length - 1];

  for (let i = 0; i < CAM_KEYS.length - 1; i++) {
    const k0 = CAM_KEYS[i];
    const k1 = CAM_KEYS[i + 1];
    if (clamped >= k0.t && clamped <= k1.t) {
      a = k0;
      b = k1;
      break;
    }
  }

  if (b.cut && clamped < b.t) {
    return a;
  }

  const span = Math.max(0.0001, b.t - a.t);
  const u = b.cut ? 0 : easeInOut((clamped - a.t) / span);

  return {
    t: clamped,
    pos: lerp3(a.pos, b.pos, u),
    look: lerp3(a.look, b.look, u),
    fov: lerp(a.fov, b.fov, u),
    fd: lerp(a.fd, b.fd, u),
    ap: lerp(a.ap, b.ap, u),
    roll: lerp(a.roll ?? 0, b.roll ?? 0, u),
  };
};

// Normalized wipe progress for the chalk erasure on brick (0 = intact, 1 = washed away)
export const wipeProgressAt = (t: number): number => {
  if (t < 2.5) {
    // Hook teases the sponge pressing into the edge of the chalk
    return easeInOut(t / 2.5) * 0.28;
  }
  if (t < 47.5) {
    return 0.0;
  }
  if (t < 51.0) {
    return easeInOut((t - 47.5) / 2.6);
  }
  return 0.92;
};
