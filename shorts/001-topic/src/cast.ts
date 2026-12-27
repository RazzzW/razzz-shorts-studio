import { V3, shotAt } from './cues';
import { CharSpec } from './draw';

export type Actor = {
  id: string;
  pos: V3;
  s?: number;
  roll?: number;
  spec: CharSpec;
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

// Locked acting helper: slow wind-up, fast move (3-7 frames), hold dead still
export const act = (t: number, at: number, wind = 0.28, hit = 0.16): number => {
  if (t < at - wind) return 0;
  if (t < at) {
    const u = (t - (at - wind)) / wind;
    return -0.18 * (u * u);
  }
  if (t < at + hit) {
    const u = (t - at) / hit;
    return -0.18 + 1.18 * (1 - (1 - u) * (1 - u));
  }
  return 1;
};

const walkSwing = (t: number, speed = 7.5, amp = 0.28) => Math.sin(t * speed) * amp;

// Dynamic shade side: away from the main doorway gas lantern at [0.0, 2.35, 0.25]
const lightSide = (pos: V3): number => (pos[0] >= 0 ? 1 : -1);

export function castAt(t: number, _cam: V3): Actor[] {
  const shot = shotAt(t);
  const actors: Actor[] = [];

  // --- Sir Charles Warren ---
  if (shot === 'hook-sponge') {
    const wipe = act(t, 0.45, 0.2, 0.45);
    const pos: V3 = [-0.45, 0, 0.48];
    actors.push({
      id: 'warren',
      pos,
      s: 1.0,
      spec: {
        role: 'warren',
        eyes: 'half',
        mouth: 'stern',
        browTilt: 0.55,
        shadeSide: lightSide(pos),
        armR: 1.2 + wipe * 0.55,
        bendR: 0.4,
        prop: 'sponge',
        look: 0.25,
      },
    });
  } else if (shot === 'hook-warren') {
    const pos: V3 = [-0.28, 0, 0.55];
    actors.push({
      id: 'warren',
      pos,
      s: 1.0,
      spec: {
        role: 'warren',
        eyes: t > 3.6 ? 'squint' : 'half',
        mouth: 'stern',
        browTilt: 0.75,
        shadeSide: lightSide(pos),
        armR: 0.65,
        prop: 'sponge',
        look: 0.1,
      },
    });
  } else if (shot === 'constable-follow') {
    const u = clamp01((t - 11.0) / 7.0);
    const pos: V3 = [0.22 - u * 0.12, 0, 3.2 - u * 2.1];
    const leg = u < 0.85 ? walkSwing(t, 6.2, 0.25) : 0;
    actors.push({
      id: 'constable',
      pos,
      s: 0.96,
      spec: {
        role: 'constable',
        eyes: t > 16.5 ? 'ring' : 'half',
        mouth: t > 16.5 ? 'o' : 'leaf',
        browTilt: t > 16.5 ? -0.45 : 0.1,
        shadeSide: lightSide(pos),
        legL: leg,
        legR: -leg,
        armR: 0.45,
        lean: t > 16.2 ? 0.22 : 0.04,
        prop: 'none',
      },
    });
  } else if (shot === 'standoff-ots') {
    const enter = clamp01((t - 25.0) / 3.2);
    const detPos: V3 = [-0.88, 0, 1.55];
    const warPos: V3 = [0.18 - enter * 0.24, 0, 0.68];
    actors.push({
      id: 'detective',
      pos: detPos,
      s: 0.96,
      spec: {
        role: 'detective',
        eyes: 'dot',
        mouth: 'squiggle',
        browTilt: -0.65,
        shadeSide: lightSide(detPos),
        armR: 0.35 + act(t, 26.8, 0.22, 0.2) * 0.45,
        look: 0.4,
      },
    });
    actors.push({
      id: 'warren',
      pos: warPos,
      s: 1.0,
      spec: {
        role: 'warren',
        eyes: 'squint',
        mouth: 'stern',
        browTilt: 0.8,
        shadeSide: lightSide(warPos),
        armL: 0.1,
        armR: 0.15,
        look: -0.3,
      },
    });
  } else if (shot === 'watch-decision') {
    const pos: V3 = [-0.25, 0, 0.62];
    const raiseWatch = act(t, 33.4, 0.25, 0.25);
    actors.push({
      id: 'warren',
      pos,
      s: 1.0,
      spec: {
        role: 'warren',
        eyes: 'half',
        mouth: 'stern',
        browTilt: 0.5,
        shadeSide: lightSide(pos),
        armR: 0.35 + raiseWatch * 0.72,
        prop: 'watch',
        look: 0.2,
      },
    });
    // Superintendent Arnold standing calmly beside him
    const arnoldPos: V3 = [0.46, 0, 0.76];
    actors.push({
      id: 'constable',
      pos: arnoldPos,
      s: 0.96,
      spec: {
        role: 'constable',
        eyes: 'half',
        mouth: 'stern',
        browTilt: 0.35,
        shadeSide: lightSide(arnoldPos),
        look: -0.25,
      },
    });
  } else if (shot === 'sponge-wipe') {
    const scrub = Math.sin((t - 47.5) * 6.0) * 0.25;
    const pos: V3 = [-0.42, 0, 0.52];
    actors.push({
      id: 'warren',
      pos,
      s: 1.0,
      spec: {
        role: 'warren',
        eyes: 'squint',
        mouth: 'stern',
        browTilt: 0.65,
        shadeSide: lightSide(pos),
        armR: 1.25 + scrub,
        prop: 'sponge',
        look: 0.35,
      },
    });
  } else if (shot === 'notebooks') {
    const c1Pos: V3 = [-0.36, 0, 1.05];
    const c2Pos: V3 = [0.46, 0, 1.08];
    const scratch = Math.sin(t * 9.0) * 0.08;
    actors.push({
      id: 'constable1',
      pos: c1Pos,
      s: 0.95,
      spec: {
        role: 'constable',
        eyes: 'squint',
        mouth: 'leaf',
        browTilt: 0.25,
        shadeSide: lightSide(c1Pos),
        armR: 0.8 + scratch,
        headRot: 0.22,
        prop: 'notebook',
      },
    });
    actors.push({
      id: 'detective',
      pos: c2Pos,
      s: 0.95,
      spec: {
        role: 'detective',
        eyes: 'squint',
        mouth: 'squiggle',
        browTilt: 0.15,
        shadeSide: lightSide(c2Pos),
        armR: 0.8 - scratch,
        headRot: -0.22,
        prop: 'notebook',
      },
    });
  }

  // --- Background East End Crowd (alley-wide, watch-decision end, crowd-crane) ---
  if (shot === 'alley-wide' || shot === 'crowd-crane') {
    const extras: Array<{ id: string; role: 'extra1' | 'extra2' | 'extra3'; pos: V3; look: number }> = [
      { id: 'folk1', role: 'extra1', pos: [-1.25, 0, 3.6], look: 0.2 },
      { id: 'folk2', role: 'extra2', pos: [1.35, 0, 3.2], look: -0.2 },
      { id: 'folk3', role: 'extra3', pos: [0.95, 0, 4.9], look: -0.15 },
      { id: 'folk4', role: 'extra1', pos: [-1.1, 0, 5.4], look: 0.15 },
    ];
    for (const ex of extras) {
      actors.push({
        id: ex.id,
        pos: ex.pos,
        s: 0.94,
        spec: {
          role: ex.role,
          eyes: 'half',
          mouth: 'stern',
          browTilt: 0.55,
          shadeSide: lightSide(ex.pos),
          armR: shot === 'crowd-crane' ? 0.35 : 0.1,
          look: ex.look,
        },
      });
    }
  }

  return actors;
}
