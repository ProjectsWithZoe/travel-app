"use client";

import { useEffect, useState } from "react";

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function useLoadingProgress(isLoading: boolean) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (isLoading) {
      setReady(false);
      setProgress(0);
      const start = Date.now();
      const timer = setInterval(() => {
        const elapsed = Date.now() - start;
        // Asymptotic curve approaching 90% — slows as it nears the cap
        setProgress(Math.min(90, 90 * (1 - Math.exp(-elapsed / 5000))));
      }, 80);
      return () => clearInterval(timer);
    } else {
      if (progress > 0) {
        setProgress(100);
        const t = setTimeout(() => setReady(true), 450);
        return () => clearTimeout(t);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading]);

  return { progress, ready };
}

export default function LoadingCircle({ progress }: { progress: number }) {
  const offset = CIRCUMFERENCE * (1 - progress / 100);
  const display = Math.round(progress);

  return (
    <div className="flex items-center justify-center py-32">
      <div className="relative w-[110px] h-[110px]">
        <svg width="110" height="110" viewBox="0 0 110 110" className="-rotate-90">
          {/* Track */}
          <circle
            cx="55" cy="55" r={RADIUS}
            fill="none"
            stroke="oklch(0.88 0.01 78)"
            strokeWidth="1"
          />
          {/* Progress arc */}
          <circle
            cx="55" cy="55" r={RADIUS}
            fill="none"
            stroke="oklch(0.72 0.085 75)"
            strokeWidth="1"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 0.25s ease-out" }}
          />
        </svg>
        {/* Counter centred over the circle */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-[family-name:var(--font-playfair)] italic text-lg text-foreground/70 tabular-nums">
            {display}<span className="text-xs">%</span>
          </span>
        </div>
      </div>
    </div>
  );
}
