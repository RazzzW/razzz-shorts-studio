import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { Audio } from '@remotion/media';
import { Scene } from './Scene';
import { Captions } from './Captions';

export type ShortProps = {
  audioSrc?: string;
};

export const Short: React.FC<ShortProps> = ({ audioSrc }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#0F1329' }}>
      <Scene />
      <Captions />
      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
    </AbsoluteFill>
  );
};
