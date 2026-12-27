// Locked-look 2D character canvas painter (2x resolution).
// Head: 35-46% of height, flat off-white #FCF9F4 with dynamic lilac-grey shade #E2D3DB.
// Outline: near-black warm brown #160C0E, bottom-heavy.

export type EyeStyle = 'half' | 'dot' | 'ring' | 'line' | 'squint' | 'worried';
export type MouthStyle = 'leaf' | 'smirk' | 'o' | 'squiggle' | 'stern';
export type RoleId = 'warren' | 'detective' | 'constable' | 'extra1' | 'extra2' | 'extra3';

export type CharSpec = {
  role: RoleId;
  eyes: EyeStyle;
  mouth: MouthStyle;
  browTilt?: number; // positive = stern/cross (inner down), negative = worried (inner up)
  shadeSide?: number; // -1 = shade on left, +1 = shade on right (away from strongest light)
  armL?: number;
  armR?: number;
  bendL?: number;
  bendR?: number;
  legL?: number;
  legR?: number;
  lean?: number;
  look?: number;
  headRot?: number;
  headDX?: number;
  headDY?: number;
  bodyX?: number;
  bodyY?: number;
  sq?: number;
  prop?: 'sponge' | 'lantern' | 'notebook' | 'camera' | 'watch' | 'none';
};

const PALETTE = {
  head: '#FCF9F4',
  shade: '#E2D3DB',
  line: '#160C0E',
  mitten: '#241B1E',
  warrenBody: '#1E2A44',
  warrenAccent: '#C8A24A',
  warrenShirt: '#F1ECE2',
  detectiveBody: '#4A3F35',
  detectiveAccent: '#B5653B',
  detectiveVest: '#6A5644',
  constableBody: '#222938',
  constableAccent: '#8A9BB5',
  extra1: '#3A3340',
  extra2: '#59423A',
  extra3: '#2F3A36',
  extraAccent: '#9E5A47',
};

export const CHAR_TEX_W = 512;
export const CHAR_TEX_H = 768;

const drawNoodleLimb = (
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  bow: number,
  width: number,
  strokeCol: string,
  fillCol: string,
) => {
  const mx = (x0 + x1) * 0.5 + bow;
  const my = (y0 + y1) * 0.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Outer ink
  ctx.strokeStyle = strokeCol;
  ctx.lineWidth = width + 14;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(mx, my, x1, y1);
  ctx.stroke();
  // Inner color
  ctx.strokeStyle = fillCol;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(mx, my, x1, y1);
  ctx.stroke();
};

const drawMitten = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  ctx.fillStyle = PALETTE.mitten;
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
};

export const paintCharacter = (ctx: CanvasRenderingContext2D, spec: CharSpec) => {
  const W = CHAR_TEX_W;
  const H = CHAR_TEX_H;
  ctx.clearRect(0, 0, W, H);
  ctx.save();

  const cx = W * 0.5 + (spec.bodyX ?? 0) * 60;
  const groundY = H - 36;
  const bodyTop = 305 + (spec.bodyY ?? 0) * 40;
  const bodyH = 225;
  const headR = 112;
  const headCX = cx + (spec.headDX ?? 0) * 20;
  const headCY = bodyTop - headR * 0.72 + (spec.headDY ?? 0) * 20;
  const shadeSide = spec.shadeSide ?? 1;

  const bodyCol =
    spec.role === 'warren'
      ? PALETTE.warrenBody
      : spec.role === 'detective'
        ? PALETTE.detectiveBody
        : spec.role === 'constable'
          ? PALETTE.constableBody
          : spec.role === 'extra1'
            ? PALETTE.extra1
            : spec.role === 'extra2'
              ? PALETTE.extra2
              : PALETTE.extra3;

  const accentCol =
    spec.role === 'warren'
      ? PALETTE.warrenAccent
      : spec.role === 'detective'
        ? PALETTE.detectiveAccent
        : spec.role === 'constable'
          ? PALETTE.constableAccent
          : PALETTE.extraAccent;

  // Apply torso lean around feet
  ctx.translate(cx, groundY);
  ctx.rotate((spec.lean ?? 0) * 0.25);
  ctx.translate(-cx, -groundY);

  // --- LEGS (thin, planted, slight S-curve) ---
  const hipY = bodyTop + bodyH - 18;
  const legL = spec.legL ?? 0;
  const legR = spec.legR ?? 0;
  drawNoodleLimb(ctx, cx - 26, hipY, cx - 34 + legL * 65, groundY - 8, -14, 16, PALETTE.line, '#1A161A');
  drawNoodleLimb(ctx, cx + 26, hipY, cx + 34 + legR * 65, groundY - 8, 14, 16, PALETTE.line, '#1A161A');

  // Boots
  ctx.fillStyle = PALETTE.line;
  ctx.beginPath();
  ctx.ellipse(cx - 38 + legL * 65, groundY - 4, 24, 11, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 38 + legR * 65, groundY - 4, 24, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // --- BACK ARM ---
  const armL = spec.armL ?? 0;
  const handLX = cx - 82 + Math.sin(armL) * 42;
  const handLY = bodyTop + 140 - Math.cos(armL) * 28;
  drawNoodleLimb(
    ctx,
    cx - 56,
    bodyTop + 42,
    handLX,
    handLY,
    -24 - (spec.bendL ?? 0) * 18,
    18,
    PALETTE.line,
    bodyCol,
  );
  drawMitten(ctx, handLX, handLY, 18);

  // --- BODY (narrow flared bell / greatcoat, ~0.6x head width) ---
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 56, bodyTop + 12);
  ctx.quadraticCurveTo(cx, bodyTop - 6, cx + 56, bodyTop + 12);
  ctx.quadraticCurveTo(cx + 88, bodyTop + bodyH * 0.72, cx + 76, bodyTop + bodyH);
  ctx.quadraticCurveTo(cx, bodyTop + bodyH + 14, cx - 76, bodyTop + bodyH);
  ctx.quadraticCurveTo(cx - 88, bodyTop + bodyH * 0.72, cx - 56, bodyTop + 12);
  ctx.closePath();
  ctx.fillStyle = bodyCol;
  ctx.fill();

  // Baked shade on side away from light
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(20, 12, 34, 0.34)';
  const sx = shadeSide > 0 ? cx + 18 : cx - 96;
  ctx.fillRect(sx, bodyTop - 20, 92, bodyH + 40);

  // Layered costume details
  if (spec.role === 'warren') {
    // Wing collar + cravat + brass buttons + badge
    ctx.fillStyle = PALETTE.warrenShirt;
    ctx.beginPath();
    ctx.moveTo(cx - 24, bodyTop);
    ctx.lineTo(cx, bodyTop + 42);
    ctx.lineTo(cx + 24, bodyTop);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5B1F27';
    ctx.beginPath();
    ctx.moveTo(cx - 8, bodyTop + 14);
    ctx.lineTo(cx + 8, bodyTop + 14);
    ctx.lineTo(cx + 12, bodyTop + 72);
    ctx.lineTo(cx, bodyTop + 88);
    ctx.lineTo(cx - 12, bodyTop + 72);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = accentCol;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(cx - 16, bodyTop + 98 + i * 28, 5, 0, Math.PI * 2);
      ctx.arc(cx + 16, bodyTop + 98 + i * 28, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Gilded badge
    ctx.beginPath();
    ctx.arc(cx + 30, bodyTop + 62, 11, 0, Math.PI * 2);
    ctx.fill();
  } else if (spec.role === 'detective') {
    // Checked waistcoat + scarf
    ctx.fillStyle = PALETTE.detectiveVest;
    ctx.fillRect(cx - 26, bodyTop + 12, 52, 130);
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = 3;
    for (let y = bodyTop + 34; y < bodyTop + 135; y += 22) {
      ctx.beginPath();
      ctx.moveTo(cx - 24, y);
      ctx.lineTo(cx + 24, y);
      ctx.stroke();
    }
    ctx.fillStyle = accentCol;
    ctx.beginPath();
    ctx.roundRect(cx - 32, bodyTop + 6, 64, 24, 10);
    ctx.fill();
  } else if (spec.role === 'constable') {
    // Wide leather belt + brass buckle + buttons
    ctx.fillStyle = PALETTE.line;
    ctx.fillRect(cx - 82, bodyTop + 128, 164, 20);
    ctx.fillStyle = '#C9A858';
    ctx.fillRect(cx - 18, bodyTop + 126, 36, 24);
    ctx.fillStyle = accentCol;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(cx, bodyTop + 44 + i * 28, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Extras: apron/shawl stripe
    ctx.fillStyle = accentCol;
    ctx.fillRect(cx - 60, bodyTop + 18, 120, 18);
  }
  ctx.restore();

  // Bottom-heavy body outline
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.restore();

  // --- FRONT ARM + PROP ---
  const armR = spec.armR ?? 0;
  const handRX = cx + 82 + Math.sin(armR) * 58;
  const handRY = bodyTop + 130 - Math.cos(armR) * 54;
  drawNoodleLimb(
    ctx,
    cx + 56,
    bodyTop + 42,
    handRX,
    handRY,
    24 + (spec.bendR ?? 0) * 18,
    18,
    PALETTE.line,
    bodyCol,
  );
  if (spec.prop === 'sponge') {
    ctx.fillStyle = '#B89B5E';
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(handRX - 24, handRY - 20, 48, 36, 12);
    ctx.fill();
    ctx.stroke();
  } else if (spec.prop === 'notebook') {
    ctx.fillStyle = '#EFE6D2';
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(handRX - 22, handRY - 28, 44, 52, 6);
    ctx.fill();
    ctx.stroke();
  } else if (spec.prop === 'watch') {
    ctx.fillStyle = '#E5C675';
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(handRX, handRY - 12, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FCF9F4';
    ctx.beginPath();
    ctx.arc(handRX, handRY - 12, 18, 0, Math.PI * 2);
    ctx.fill();
    // 5:30 hands
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(handRX, handRY - 12);
    ctx.lineTo(handRX + 5, handRY - 2);
    ctx.moveTo(handRX, handRY - 12);
    ctx.lineTo(handRX, handRY + 3);
    ctx.stroke();
  }
  drawMitten(ctx, handRX, handRY, 18);

  // --- HEAD (wide bean / rounded square, off-white + dynamic lilac shade) ---
  ctx.save();
  ctx.translate(headCX, headCY);
  ctx.rotate((spec.headRot ?? 0) * 0.16);

  ctx.beginPath();
  if (spec.role === 'warren') {
    ctx.roundRect(-headR * 0.92, -headR * 0.86, headR * 1.84, headR * 1.66, 56);
  } else if (spec.role === 'detective') {
    ctx.ellipse(0, 0, headR * 1.0, headR * 0.86, 0, 0, Math.PI * 2);
  } else {
    ctx.ellipse(0, 0, headR * 0.95, headR * 0.92, 0, 0, Math.PI * 2);
  }
  ctx.fillStyle = PALETTE.head;
  ctx.fill();

  // Dynamic lilac-grey side shade away from strongest light
  ctx.save();
  ctx.clip();
  ctx.fillStyle = PALETTE.shade;
  ctx.beginPath();
  ctx.arc(shadeSide * headR * 0.62, headR * 0.18, headR * 0.98, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Bottom-heavy outline
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 11;
  ctx.stroke();

  // --- FACE KIT ---
  const eyeY = -6;
  const eyeSep = 38;
  const lookX = (spec.look ?? 0) * 14;
  const browTilt = spec.browTilt ?? 0;

  const drawEye = (ex: number, side: number) => {
    ctx.save();
    ctx.translate(ex + lookX, eyeY);
    if (spec.eyes === 'half') {
      ctx.fillStyle = PALETTE.line;
      ctx.beginPath();
      ctx.arc(0, 2, 13, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();
    } else if (spec.eyes === 'dot') {
      ctx.fillStyle = PALETTE.line;
      ctx.beginPath();
      ctx.ellipse(0, 2, 11, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (spec.eyes === 'ring') {
      ctx.fillStyle = PALETTE.head;
      ctx.strokeStyle = PALETTE.line;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 2, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.line;
      ctx.beginPath();
      ctx.arc(0, 2, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (spec.eyes === 'squint' || spec.eyes === 'line') {
      ctx.strokeStyle = PALETTE.line;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-15, 2);
      ctx.lineTo(15, 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = PALETTE.line;
      ctx.beginPath();
      ctx.ellipse(0, 2, 12, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tapered brow
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-22, -20 - side * browTilt * 10);
    ctx.lineTo(22, -20 + side * browTilt * 10);
    ctx.stroke();
    ctx.restore();
  };

  drawEye(-eyeSep, -1);
  drawEye(eyeSep, 1);

  // Mouth
  const my = 42;
  ctx.save();
  ctx.translate(lookX * 0.5, my);
  if (spec.mouth === 'o') {
    ctx.fillStyle = PALETTE.line;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (spec.mouth === 'squiggle') {
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.quadraticCurveTo(-11, -9, 0, 0);
    ctx.quadraticCurveTo(11, 9, 22, 0);
    ctx.stroke();
  } else if (spec.mouth === 'stern') {
    ctx.strokeStyle = PALETTE.line;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-18, 4);
    ctx.quadraticCurveTo(0, -4, 18, 4);
    ctx.stroke();
  } else {
    // Leaf neutral mouth
    ctx.fillStyle = PALETTE.line;
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.quadraticCurveTo(0, 12, 16, 0);
    ctx.quadraticCurveTo(0, -3, -16, 0);
    ctx.fill();
  }
  ctx.restore();

  // --- HERO MARKER HATS ---
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 10;
  if (spec.role === 'warren') {
    // Tall silver-banded Victorian top hat
    ctx.fillStyle = '#181A24';
    ctx.beginPath();
    ctx.roundRect(-64, -headR - 72, 128, 92, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#AEB8C8';
    ctx.fillRect(-62, -headR + 2, 124, 16);
    ctx.fillStyle = '#181A24';
    ctx.beginPath();
    ctx.roundRect(-94, -headR + 12, 188, 22, 11);
    ctx.fill();
    ctx.stroke();
  } else if (spec.role === 'detective') {
    // Bowler hat
    ctx.fillStyle = '#3B2F26';
    ctx.beginPath();
    ctx.arc(0, -headR + 16, 74, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-92, -headR + 10, 184, 20, 10);
    ctx.fill();
    ctx.stroke();
  } else if (spec.role === 'constable') {
    // Tall Victorian police helmet with silver plate
    ctx.fillStyle = '#1B2230';
    ctx.beginPath();
    ctx.ellipse(0, -headR + 8, 74, 72, 0, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9BAAC2';
    ctx.beginPath();
    ctx.arc(0, -headR - 58, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-84, -headR + 6, 168, 18, 9);
    ctx.fill();
    ctx.stroke();
  } else {
    // Flat cap
    ctx.fillStyle = '#3E3638';
    ctx.beginPath();
    ctx.ellipse(0, -headR + 18, 78, 28, -0.08, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-72, -headR + 10, 148, 14, 7);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
};
