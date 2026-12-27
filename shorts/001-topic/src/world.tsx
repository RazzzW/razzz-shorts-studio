import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Palette } from './cues';

// Deterministic procedural textures (no Math.random)
const makeCobbleTexture = () => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#181A28';
  ctx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 16; row++) {
    const y = row * 32;
    const off = (row % 2) * 24;
    for (let col = -1; col < 12; col++) {
      const x = col * 48 + off;
      const shade = 28 + ((row * 17 + col * 31) & 15);
      ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 18})`;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, 44, 28, 5);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 12);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

const makeBrickTexture = () => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#120D11';
  ctx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 16; row++) {
    const y = row * 32;
    const off = (row % 2) * 32;
    for (let col = -1; col < 10; col++) {
      const x = col * 64 + off;
      const v = ((row * 29 + col * 13) & 15) * 1.4;
      ctx.fillStyle = `rgb(${Math.round(52 + v)}, ${Math.round(33 + v * 0.6)}, ${Math.round(34 + v * 0.6)})`;
      ctx.fillRect(x + 2, y + 2, 60, 28);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

const makeSignTexture = (text: string, bg: string, fg: string, sub?: string) => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#160C0E';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, c.width - 10, c.height - 10);
  ctx.fillStyle = fg;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, sub ? 62 : 82);
  if (sub) {
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText(sub, c.width / 2, 114);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

const makeChalkCanvas = () => {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  return c;
};

const paintChalkWall = (canvas: HTMLCanvasElement, wipe: number) => {
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Dark soot-blackened brick backing
  ctx.fillStyle = '#1A1317';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let row = 0; row < 10; row++) {
    const y = row * 38;
    const off = (row % 2) * 44;
    for (let col = -1; col < 14; col++) {
      const x = col * 88 + off;
      const v = ((row * 19 + col * 11) & 15) * 1.1;
      ctx.fillStyle = `rgb(${Math.round(38 + v)}, ${Math.round(27 + v * 0.6)}, ${Math.round(30 + v * 0.7)})`;
      ctx.fillRect(x + 2, y + 2, 84, 34);
    }
  }

  // Chalk message
  ctx.save();
  ctx.fillStyle = 'rgba(236, 232, 224, 0.92)';
  ctx.font = 'italic 46px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Juwes are The men', canvas.width / 2, 128);
  ctx.fillText('that Will not be Blamed', canvas.width / 2, 198);
  ctx.fillText('for nothing', canvas.width / 2, 268);
  ctx.restore();

  // Wet sponge wipe smear moving across from left to right
  if (wipe > 0.001) {
    const wipeX = wipe * (canvas.width + 180) - 90;
    const grad = ctx.createLinearGradient(0, 0, wipeX + 80, 0);
    grad.addColorStop(0, 'rgba(34, 32, 42, 0.90)');
    grad.addColorStop(0.75, 'rgba(52, 48, 60, 0.82)');
    grad.addColorStop(1, 'rgba(34, 32, 42, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 42, Math.max(0, wipeX + 80), 295);

    // Dirty grey water streaks dripping downward
    ctx.fillStyle = 'rgba(95, 92, 108, 0.35)';
    for (let i = 0; i < 12; i++) {
      const sx = 60 + i * 78;
      if (sx < wipeX) {
        const len = 45 + ((i * 37) % 90);
        ctx.fillRect(sx, 210, 12, len);
      }
    }
  }
};

export const World: React.FC<{ t: number; palette: Palette; wipe: number }> = ({
  t,
  palette,
  wipe,
}) => {
  const cobbleTex = useMemo(() => makeCobbleTexture(), []);
  const brickTex = useMemo(() => makeBrickTexture(), []);
  const streetSignTex = useMemo(
    () => makeSignTexture('GOULSTON ST', '#EAE3D2', '#160C0E', 'WHITECHAPEL E.'),
    [],
  );
  const posterTex = useMemo(
    () => makeSignTexture('WHITECHAPEL NEWS', '#D8C7A6', '#1F1416', 'EXTRA! — 1888'),
    [],
  );
  const chalkCanvas = useMemo(() => makeChalkCanvas(), []);
  const chalkTex = useMemo(() => {
    const tex = new THREE.CanvasTexture(chalkCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [chalkCanvas]);

  // Repaint chalk deterministically from wipe progress
  paintChalkWall(chalkCanvas, wipe);
  chalkTex.needsUpdate = true;

  // Water drip Y driven purely by t
  const dripPhase = (t * 1.45) % 1;
  const dripY = 1.45 - dripPhase * dripPhase * 1.4;

  // Subtle lantern flicker driven purely by t
  const flicker = 0.94 + 0.06 * Math.sin(t * 7.3) * Math.sin(t * 13.1);

  return (
    <group>
      {/* Sky dome backdrop */}
      <mesh>
        <sphereGeometry args={[38, 24, 16]} />
        <meshBasicMaterial color={palette.skyTop} side={THREE.BackSide} />
      </mesh>

      {/* Fog */}
      <fog attach="fog" args={[palette.fog, palette.fogNear, palette.fogFar]} />

      {/* Wet Belgian-block cobblestone floor (mirrored by LightPost) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 4]} receiveShadow>
        <planeGeometry args={[20, 28]} />
        <meshStandardMaterial
          name="wet_cobbles"
          map={cobbleTex}
          roughness={0.28}
          metalness={0.18}
          color="#6C6E88"
        />
      </mesh>

      {/* Main brick wall (108-119 Goulston Street) */}
      <mesh position={[0, 2.8, -0.25]} receiveShadow castShadow>
        <boxGeometry args={[12, 5.6, 0.4]} />
        <meshStandardMaterial map={brickTex} roughness={0.86} metalness={0.04} />
      </mesh>

      {/* Recessed dark stairwell doorway */}
      <mesh position={[-1.45, 1.35, -0.02]}>
        <boxGeometry args={[1.35, 2.7, 0.14]} />
        <meshStandardMaterial color="#0E0B14" roughness={0.95} />
      </mesh>
      {/* Doorway wooden lintel */}
      <mesh position={[-1.45, 2.78, 0.08]} castShadow>
        <boxGeometry args={[1.65, 0.22, 0.26]} />
        <meshStandardMaterial color="#2A1E1B" roughness={0.82} />
      </mesh>

      {/* Chalked brick panel on right of doorway */}
      <mesh position={[0.02, 1.62, -0.03]}>
        <planeGeometry args={[1.85, 0.7]} />
        <meshStandardMaterial map={chalkTex} roughness={0.9} metalness={0.02} />
      </mesh>

      {/* Goulston Street sign in upper third */}
      <mesh position={[0.0, 2.72, 0.02]}>
        <planeGeometry args={[1.35, 0.42]} />
        <meshStandardMaterial map={streetSignTex} roughness={0.65} />
      </mesh>

      {/* Whitechapel News poster on right brick wall */}
      <mesh position={[2.2, 1.85, -0.03]}>
        <planeGeometry args={[0.92, 0.62]} />
        <meshStandardMaterial map={posterTex} roughness={0.78} />
      </mesh>

      {/* Side tenement alley walls */}
      <mesh position={[-3.4, 2.8, 5.5]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[12, 5.6, 0.4]} />
        <meshStandardMaterial map={brickTex} roughness={0.88} />
      </mesh>
      <mesh position={[3.4, 2.8, 5.5]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[12, 5.6, 0.4]} />
        <meshStandardMaterial map={brickTex} roughness={0.88} />
      </mesh>

      {/* Wooden threshold step + bloodstained torn apron scrap */}
      <mesh position={[0.02, 0.06, 0.14]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.12, 0.5]} />
        <meshStandardMaterial color="#342621" roughness={0.84} />
      </mesh>
      {/* Torn linen apron scrap */}
      <mesh position={[0.06, 0.135, 0.16]} rotation={[-Math.PI / 2, 0, 0.25]} castShadow>
        <planeGeometry args={[0.38, 0.26]} />
        <meshStandardMaterial color="#DDD4C4" roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
      {/* Crimson stain on apron */}
      <mesh position={[0.1, 0.138, 0.17]} rotation={[-Math.PI / 2, 0, 0.1]}>
        <circleGeometry args={[0.09, 16]} />
        <meshStandardMaterial color="#6D131A" roughness={0.55} />
      </mesh>

      {/* Wooden bucket beside wall */}
      <group position={[0.78, 0, 0.28]}>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.19, 0.16, 0.44, 16]} />
          <meshStandardMaterial color="#4A3628" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.41, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.165, 16]} />
          <meshStandardMaterial color="#252834" roughness={0.18} metalness={0.35} />
        </mesh>
        {/* Contact disc */}
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.26, 20]} />
          <meshBasicMaterial color="#1A0E38" transparent opacity={0.62} />
        </mesh>
      </group>

      {/* Iron drain grate */}
      <mesh position={[0.12, 0.008, 1.35]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.62, 0.42]} />
        <meshStandardMaterial color="#222530" roughness={0.48} metalness={0.75} />
      </mesh>

      {/* Animated water drip falling from chalk wall toward grate */}
      {t > 47.5 && (
        <mesh position={[0.1, dripY, 0.06]}>
          <sphereGeometry args={[0.018, 10, 10]} />
          <meshStandardMaterial
            color="#A8B8D8"
            roughness={0.1}
            metalness={0.2}
            transparent
            opacity={0.75}
          />
        </mesh>
      )}

      {/* Main glowing gas wall-lantern above doorway */}
      <group position={[0.0, 2.38, 0.24]}>
        <mesh>
          <boxGeometry args={[0.26, 0.34, 0.26]} />
          <meshStandardMaterial
            color="#FFF0C8"
            emissive={palette.lanternCol}
            emissiveIntensity={2.8 * flicker}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <coneGeometry args={[0.22, 0.16, 4]} />
          <meshStandardMaterial color="#191922" roughness={0.5} metalness={0.7} />
        </mesh>
        <pointLight
          color={palette.lanternCol}
          intensity={palette.lanternI * flicker}
          distance={12}
          decay={2}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.001}
        />
      </group>

      {/* Receding street gas lamps down the alley */}
      {[
        [-2.75, 4.2],
        [2.75, 6.8],
        [-2.75, 9.6],
      ].map(([lx, lz], i) => (
        <group key={i} position={[lx, 0, lz]}>
          <mesh position={[0, 1.65, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.09, 3.3, 10]} />
            <meshStandardMaterial color="#181A24" roughness={0.5} metalness={0.75} />
          </mesh>
          <mesh position={[0, 3.4, 0]}>
            <boxGeometry args={[0.28, 0.36, 0.28]} />
            <meshStandardMaterial
              color="#FFE6B5"
              emissive={palette.lanternCol}
              emissiveIntensity={2.4 * flicker}
            />
          </mesh>
        </group>
      ))}

      {/* Vintage City Police bellows camera on tripod (visible during standoff) */}
      {t >= 24.5 && t <= 34.0 && (
        <group position={[-0.78, 0, 1.25]}>
          <mesh position={[0, 1.12, 0]} castShadow>
            <boxGeometry args={[0.28, 0.24, 0.34]} />
            <meshStandardMaterial color="#3A281E" roughness={0.72} />
          </mesh>
          <mesh position={[0, 1.12, -0.22]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.06, 0.075, 0.14, 16]} />
            <meshStandardMaterial color="#B89A48" roughness={0.35} metalness={0.8} />
          </mesh>
          {[-0.22, 0.22, 0].map((tx, idx) => (
            <mesh
              key={idx}
              position={[tx * 0.6, 0.56, idx === 2 ? -0.2 : 0.12]}
              rotation={[idx === 2 ? 0.18 : -0.1, 0, tx * 0.6]}
            >
              <cylinderGeometry args={[0.018, 0.018, 1.18, 8]} />
              <meshStandardMaterial color="#2D2018" roughness={0.8} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
