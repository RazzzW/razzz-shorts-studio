import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { useThree } from '@react-three/fiber';
import { camAt, paletteAt, wipeProgressAt } from './cues';
import { castLook } from './lookmotion';
import { CHAR_TEX_H, CHAR_TEX_W, paintCharacter } from './draw';
import { LightPost, LitCard, setCardLights } from './lightkit';
import { World } from './world';

const CameraSync: React.FC<{
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
  roll?: number;
}> = ({ pos, look, fov, roll = 0 }) => {
  const { camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(pos[0], pos[1], pos[2]);
  cam.fov = fov;
  cam.near = 0.08;
  cam.far = 80;
  cam.updateProjectionMatrix();
  cam.lookAt(look[0], look[1], look[2]);
  if (roll !== 0) {
    cam.rotateZ(roll);
  }
  return null;
};

const ActorCards: React.FC<{ t: number; camPos: [number, number, number] }> = ({
  t,
  camPos,
}) => {
  const actors = castLook(t, camPos);
  const canvases = useMemo(() => new Map<string, HTMLCanvasElement>(), []);
  const textures = useMemo(() => new Map<string, THREE.CanvasTexture>(), []);

  return (
    <group>
      {actors.map((a) => {
        let canvas = canvases.get(a.id);
        let tex = textures.get(a.id);
        if (!canvas || !tex) {
          canvas = document.createElement('canvas');
          canvas.width = CHAR_TEX_W;
          canvas.height = CHAR_TEX_H;
          tex = new THREE.CanvasTexture(canvas);
          tex.colorSpace = THREE.SRGBColorSpace;
          canvases.set(a.id, canvas);
          textures.set(a.id, tex);
        }
        const ctx = canvas.getContext('2d')!;
        paintCharacter(ctx, a.spec);
        tex.needsUpdate = true;

        const scale = a.s ?? 1;
        return (
          <LitCard
            key={a.id}
            id={a.id}
            tex={tex}
            base={a.pos}
            w={1.18 * scale}
            h={1.76 * scale}
            yOff={0}
            cam={camPos}
            roll={a.roll ?? 0}
            texPx={[CHAR_TEX_W, CHAR_TEX_H]}
          />
        );
      })}
    </group>
  );
};

const SceneContent: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const cam = camAt(t);
  const pal = paletteAt(t);
  const wipe = wipeProgressAt(t);

  // Set locked character lighting before cards render
  setCardLights(
    [
      { pos: [0.0, 2.38, 0.24], col: pal.lanternCol, i: pal.lanternI, rim: 2.2 },
      { pos: [-2.75, 3.4, 4.2], col: '#FFAE42', i: 8, rim: 1.0 },
      { dir: [0.2, 1.0, 0.4], col: pal.hemiSky, i: 0.45, rim: 0.35, fill: true },
    ],
    {
      amb: pal.amb,
      ambI: pal.ambI,
      at: [-0.25, 0.0, 0.6],
      level: pal.level,
    },
  );

  return (
    <>
      <CameraSync pos={cam.pos} look={cam.look} fov={cam.fov} roll={cam.roll} />

      {/* Low blue-violet hemisphere fill so shadows read violet */}
      <hemisphereLight args={[pal.hemiSky, pal.hemiGround, pal.hemiI]} />

      <World t={t} palette={pal} wipe={wipe} />
      <ActorCards t={t} camPos={cam.pos} />

      <LightPost
        fd={cam.fd}
        ap={cam.ap}
        probe={[0, 1.4, 0.6]}
        pkey={pal.id}
        expo={pal.expo}
        bloom={pal.bloom}
        floors={['wet_cobbles']}
        floorY={0}
        metal={1.4}
      />
    </>
  );
};

export const Scene: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
    >
      <SceneContent />
    </ThreeCanvas>
  );
};
