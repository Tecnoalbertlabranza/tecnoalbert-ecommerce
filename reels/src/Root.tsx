import React from "react";
import { Composition } from "remotion";
import captionsData from "./captions.json";
import { VivobookReel } from "./VivobookReel";

const FPS = 30;
const DURATION_IN_FRAMES = Math.ceil((captionsData.durationSec + 0.8) * FPS);

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="VivobookGo14Reel"
      component={VivobookReel}
      durationInFrames={DURATION_IN_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
