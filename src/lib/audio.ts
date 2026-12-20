let audioCtx: AudioContext | null = null;

export function initAudio(): AudioContext | null {
  if (typeof window === "undefined") return null;

  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }

  if (audioCtx && audioCtx.state === "suspended") {
    void audioCtx.resume();
  }

  return audioCtx;
}

export function playElasticPluckSound(
  pullDist: number,
  turningOn: boolean,
  isSoundEnabled: boolean,
  triggerPull: number
): void {
  if (!isSoundEnabled) return;

  try {
    const ctx = initAudio();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Pluck tone
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = "triangle";

    const startFreq = 480 + Math.min(260, pullDist * 3);
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.12);

    oscGain.gain.setValueAtTime(0.4, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);

    // Switch snap
    if (pullDist >= triggerPull) {
      const snap = ctx.createOscillator();
      const snapGain = ctx.createGain();
      snap.type = "sine";
      snap.frequency.setValueAtTime(turningOn ? 1800 : 1500, now + 0.02);
      snap.frequency.exponentialRampToValueAtTime(320, now + 0.06);

      snapGain.gain.setValueAtTime(0.35, now + 0.02);
      snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

      snap.connect(snapGain);
      snapGain.connect(ctx.destination);
      snap.start(now + 0.02);
      snap.stop(now + 0.07);

      // Power hum
      if (turningOn) {
        const hum = ctx.createOscillator();
        const humGain = ctx.createGain();
        hum.type = "sine";
        hum.frequency.setValueAtTime(120, now + 0.05);
        humGain.gain.setValueAtTime(0.001, now);
        humGain.gain.linearRampToValueAtTime(0.06, now + 0.08);
        humGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        hum.connect(humGain);
        humGain.connect(ctx.destination);
        hum.start(now + 0.05);
        hum.stop(now + 0.38);
      }
    }
  } catch (err) {
    console.warn("AudioContext error:", err);
  }
}

export function playColorSwitchSound(isSoundEnabled: boolean): void {
  if (!isSoundEnabled) return;

  try {
    const ctx = initAudio();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.05);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}
