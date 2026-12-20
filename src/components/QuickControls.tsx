"use client";

import type { CSSProperties } from "react";
import { COLOR_OPTIONS, LampColor } from "@/lib/themes";

interface QuickControlsProps {
  currentColor: LampColor;
  isSoundEnabled: boolean;
  onSelectColor: (color: LampColor) => void;
  onToggleSound: () => void;
}

export default function QuickControls({
  currentColor,
  isSoundEnabled,
  onSelectColor,
  onToggleSound,
}: QuickControlsProps) {
  return (
    <div className="quick-controls">
      <div className="color-palette" id="colorPalette" role="group" aria-label="Choose Lamp Color">
        {COLOR_OPTIONS.map((option) => {
          const isActive = option.id === currentColor;
          return (
            <button
              key={option.id}
              type="button"
              className={`color-dot-btn${isActive ? " active" : ""}`}
              data-color={option.id}
              style={{ "--dot-color": option.dotColor } as CSSProperties}
              aria-label={option.label}
              aria-pressed={isActive}
              title={option.title}
              onClick={() => onSelectColor(option.id)}
            />
          );
        })}
      </div>

      <button
        type="button"
        className="sound-toggle"
        id="soundToggle"
        title="Toggle Sound"
        aria-label="Toggle Sound"
        aria-pressed={isSoundEnabled}
        onClick={onToggleSound}
      >
        <svg
          className={`sound-icon sound-on${isSoundEnabled ? "" : " hidden"}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
        <svg
          className={`sound-icon sound-off${isSoundEnabled ? " hidden" : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      </button>
    </div>
  );
}
