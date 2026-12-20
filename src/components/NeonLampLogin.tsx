"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import DustCanvas from "@/components/DustCanvas";
import LampStage, { LampStageHandle } from "@/components/LampStage";
import LoginCard from "@/components/LoginCard";
import QuickControls from "@/components/QuickControls";
import { initAudio, playColorSwitchSound } from "@/lib/audio";
import { LampColor } from "@/lib/themes";

const STORAGE_COLOR_KEY = "neon-lamp-color";
const STORAGE_SOUND_KEY = "neon-lamp-sound";
const VALID_COLORS: LampColor[] = ["amber", "cyan", "rose", "mint", "moonlight"];

export default function NeonLampLogin() {
  const lampRef = useRef<LampStageHandle | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isOn, setIsOn] = useState(false);
  const [currentColor, setCurrentColor] = useState<LampColor>("amber");
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [toastMessage, setToastMessage] = useState("");

  // Hydrate persisted preferences from localStorage
  useEffect(() => {
    const savedColor = localStorage.getItem(STORAGE_COLOR_KEY) as LampColor | null;
    if (savedColor && VALID_COLORS.includes(savedColor)) {
      setCurrentColor(savedColor);
    }
    const savedSound = localStorage.getItem(STORAGE_SOUND_KEY);
    if (savedSound === "false") {
      setIsSoundEnabled(false);
    }
  }, []);

  // Sync body attributes for CSS theme & lamp power state
  useEffect(() => {
    document.body.setAttribute("data-on", isOn ? "true" : "false");
  }, [isOn]);

  useEffect(() => {
    document.body.setAttribute("data-color", currentColor);
  }, [currentColor]);

  // Global keyboard shortcut: 'L' toggles the lamp
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key.toLowerCase() === "l" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        lampRef.current?.performSimulatedPull();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage("");
    }, 2800);
  }, []);

  const handleSelectColor = (color: LampColor) => {
    if (color === currentColor) return;
    setCurrentColor(color);
    localStorage.setItem(STORAGE_COLOR_KEY, color);
    playColorSwitchSound(isSoundEnabled);

    if (isOn) {
      gsap.fromTo(
        ".svg-light-beam, .ambient-glow",
        { opacity: 0.65 },
        {
          opacity: 1,
          duration: 0.45,
          ease: "power1.out",
          onComplete: () => {
            gsap.set([".svg-light-beam", ".ambient-glow"], { clearProps: "opacity,visibility" });
          },
        }
      );
    }
  };

  const handleToggleSound = () => {
    setIsSoundEnabled((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_SOUND_KEY, String(next));
      if (next) initAudio();
      return next;
    });
  };

  return (
    <>
      <div className="ambient-glow" />
      <DustCanvas isOn={isOn} color={currentColor} />

      <QuickControls
        currentColor={currentColor}
        isSoundEnabled={isSoundEnabled}
        onSelectColor={handleSelectColor}
        onToggleSound={handleToggleSound}
      />

      <main className="scene-container">
        <LampStage
          ref={lampRef}
          isOn={isOn}
          isSoundEnabled={isSoundEnabled}
          onToggleLamp={() => setIsOn((prev) => !prev)}
        />

        <LoginCard
          isOn={isOn}
          onRequestLampOn={() => lampRef.current?.performSimulatedPull()}
          onShowToast={showToast}
        />
      </main>

      {toastMessage && (
        <div className="toast-banner" id="toastBanner" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </>
  );
}
