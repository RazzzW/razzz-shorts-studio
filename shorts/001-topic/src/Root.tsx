import React from 'react';
import { Composition } from 'remotion';
import { Short } from './Short';
import { DURATION_FRAMES, FPS, HEIGHT, WIDTH } from './cues';

export const Root: React.FC = () => {
  return (
    <Composition
      id="Short001RipperClue"
      component={Short}
      durationInFrames={DURATION_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{
        audioSrc: undefined as string | undefined,
      }}
    />
  );
};
