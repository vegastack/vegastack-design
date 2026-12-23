"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { LevelMeter } from "@/components/ui/level-meter";
import { RecordingDot } from "@/components/ui/recording-icon";
import { Duration } from "@/components/ui/relative-time";
import { Slider } from "@/components/ui/slider";

export function levelMeter(): ReactNode {
  const [level, setLevel] = React.useState(60);
  return (
    <Wrapper className="flex-col gap-6">
      <span className="flex items-center gap-3 text-sm font-medium">
        <RecordingDot />
        <Duration value={245} clock />
        <LevelMeter level={level / 100} label="Your microphone level" />
      </span>
      <Slider
        aria-label="Level"
        className="w-48"
        value={level}
        onValueChange={(next) => setLevel(next as number)}
      />
    </Wrapper>
  );
}

/** Silent, half and full; 5 bars, and 12 at a taller size. */
export function levelMeterLevels(): ReactNode {
  return (
    <Wrapper className="gap-8">
      {[0, 0.5, 1].map((level) => (
        <span key={level} className="flex items-end gap-4">
          <LevelMeter level={level} label="Microphone level" />
          <LevelMeter
            level={level}
            segments={12}
            label="Call sound level"
            className="h-5"
          />
        </span>
      ))}
    </Wrapper>
  );
}
