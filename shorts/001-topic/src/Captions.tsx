import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { WORDS } from './cues';

// Locked caption rules (master-animated-shorts section 9):
// - One word at a time, punctuation & quotes dropped
// - Clear 0.35 s after it ends if next word hasn't started
// - ~66 px at 1920 tall, heavy sans-serif, white, 11 px black stroke + soft shadow
// - Centered horizontally, top of word at ~y 1150 (60% down), no background box
// - Tiny scale-in over ~2 frames

const cleanWord = (w: string) => w.replace(/[^\p{L}\p{N}'’-]/gu, '');

export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  let activeIdx = -1;
  for (let i = 0; i < WORDS.length; i++) {
    const word = WORDS[i];
    const next = WORDS[i + 1];
    const holdEnd = next ? Math.min(word.e + 0.35, next.s) : word.e + 0.35;
    if (t >= word.s && t < holdEnd) {
      activeIdx = i;
      break;
    }
  }

  if (activeIdx < 0) return null;

  const active = WORDS[activeIdx];
  const text = cleanWord(active.w);
  if (!text) return null;

  const localFrame = Math.max(0, (t - active.s) * fps);
  const scale = interpolate(localFrame, [0, 2], [0.92, 1.0], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingTop: 1150,
      }}
    >
      <div
        style={{
          fontFamily: '"Inter Black", "Poppins ExtraBold", Impact, sans-serif',
          fontWeight: 900,
          fontSize: 66,
          lineHeight: 1.05,
          color: '#FFFFFF',
          WebkitTextStroke: '11px #000000',
          paintOrder: 'stroke fill',
          textShadow: '0 4px 12px rgba(0,0,0,0.65)',
          transform: `scale(${scale})`,
          textAlign: 'center',
          letterSpacing: '0.01em',
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};
