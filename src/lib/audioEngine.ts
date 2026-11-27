import { MelodyId } from "@/types/memory";

/**
 * Lightweight, zero-dependency Web Audio music box & tactile foley synthesizer.
 * Avoids broken external MP3 links, respects browser autoplay policies cleanly,
 * and ducks background volume smoothly when playing voice notes.
 */

const MELODIES: Record<MelodyId, { tempoMs: number; notes: number[] }> = {
  "music-box-dawn": {
    tempoMs: 560,
    notes: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 659.25, 523.25],
  },
  "meadow-waltz": {
    tempoMs: 520,
    notes: [440.0, 554.37, 659.25, 880.0, 783.99, 659.25, 587.33, 659.25],
  },
  "campus-rain": {
    tempoMs: 640,
    notes: [392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 440.0],
  },
  "chapel-breeze": {
    tempoMs: 600,
    notes: [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33],
  },
};

class CozyAudioController {
  private ctx: AudioContext | null = null;
  private recordDest: MediaStreamAudioDestinationNode | null = null;
  private timerId: ReturnType<typeof setInterval> | null = null;
  private stepIndex = 0;
  private isMuted = false;
  private isDucked = false;
  private currentMelody: MelodyId = "music-box-dawn";
  private activeAudioEl: HTMLAudioElement | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playFoley(kind: "paper" | "click" | "chime" | "candle" | "portal") {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (kind === "click") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.06);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
      return;
    }

    if (kind === "paper") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(610, now + 0.11);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
      return;
    }

    if (kind === "candle") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.25);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.27);
      return;
    }

    const chord = kind === "portal" ? [523.25, 659.25, 783.99, 1046.5] : [659.25, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(freq, now + idx * 0.07);
      g.gain.setValueAtTime(0.001, now + idx * 0.07);
      g.gain.linearRampToValueAtTime(0.055, now + idx * 0.07 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.07 + 0.55);
      o.connect(g).connect(ctx.destination);
      o.start(now + idx * 0.07);
      o.stop(now + idx * 0.07 + 0.6);
    });
  }

  public startAmbience(melody: MelodyId) {
    this.currentMelody = melody;
    this.stopAmbience();
    if (this.isMuted) return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const config = MELODIES[melody] ?? MELODIES["music-box-dawn"];
    this.stepIndex = 0;

    const triggerNote = () => {
      if (this.isMuted || !this.ctx || this.ctx.state !== "running") return;
      const freq = config.notes[this.stepIndex % config.notes.length];
      this.stepIndex += 1;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      const peak = this.isDucked ? 0.012 : 0.038;
      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      if (this.recordDest) {
        gain.connect(this.recordDest);
      }
      osc.start(now);
      osc.stop(now + 1.1);
    };

    triggerNote();
    this.timerId = setInterval(triggerNote, config.tempoMs);
  }

  public getRecordingAudioTrack(): MediaStreamTrack | null {
    const ctx = this.ensureContext();
    if (!ctx || typeof ctx.createMediaStreamDestination !== "function") return null;
    if (!this.recordDest) {
      this.recordDest = ctx.createMediaStreamDestination();
    }
    return this.recordDest.stream.getAudioTracks()[0] ?? null;
  }

  public stopAmbience() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      this.stopAmbience();
      this.stopVoiceNote();
    } else {
      this.startAmbience(this.currentMelody);
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public playVoiceNote(voiceUrl?: string, onEnded?: () => void) {
    this.stopVoiceNote();
    this.isDucked = true;

    if (voiceUrl && (voiceUrl.startsWith("data:audio") || voiceUrl.startsWith("blob:"))) {
      const audio = new Audio(voiceUrl);
      this.activeAudioEl = audio;
      audio.onended = () => {
        this.isDucked = false;
        this.activeAudioEl = null;
        onEnded?.();
      };
      audio.onerror = () => {
        this.isDucked = false;
        this.activeAudioEl = null;
        onEnded?.();
      };
      audio.play().catch(() => {
        this.isDucked = false;
        onEnded?.();
      });
      return;
    }

    // Warm music-box greeting motif when playing sample demo cassette
    const ctx = this.ensureContext();
    if (!ctx) {
      this.isDucked = false;
      onEnded?.();
      return;
    }

    const demoNotes = [523.25, 659.25, 783.99, 880, 783.99, 659.25, 587.33, 523.25];
    const now = ctx.currentTime;
    demoNotes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.28);
      gain.gain.setValueAtTime(0.001, now + i * 0.28);
      gain.gain.linearRampToValueAtTime(0.075, now + i * 0.28 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.28 + 0.35);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.28);
      osc.stop(now + i * 0.28 + 0.38);
    });

    setTimeout(() => {
      this.isDucked = false;
      onEnded?.();
    }, demoNotes.length * 290 + 150);
  }

  public stopVoiceNote() {
    if (this.activeAudioEl) {
      this.activeAudioEl.pause();
      this.activeAudioEl = null;
    }
    this.isDucked = false;
  }
}

export const cozyAudio = new CozyAudioController();
