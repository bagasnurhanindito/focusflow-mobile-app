import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

export type AmbientType = "none" | "rain" | "whitenoise";

class SoundService {
  private audioCtx: AudioContext | null = null;
  private noiseNode: AudioNode | null = null;
  private gainNode: GainNode | null = null;
  private currentType: AmbientType = "none";

  private getContext(): AudioContext | null {
    if (Platform.OS !== "web" || typeof window === "undefined") return null;
    if (!this.audioCtx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.audioCtx = new AudioCtx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  // Memutar suara latar (Hujan / White Noise)
  playAmbient(type: AmbientType): void {
    this.stopAmbient();
    this.currentType = type;

    if (type === "none") return;

    const ctx = this.getContext();
    if (!ctx) return;

    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    if (type === "whitenoise") {
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
    } else if (type === "rain") {
      // Brown noise menghasilkan frekuensi rendah menyerupai rintik hujan deras
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5;
      }
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const gainNode = ctx.createGain();
    gainNode.gain.value = type === "rain" ? 0.18 : 0.05;

    whiteNoise.connect(gainNode);
    gainNode.connect(ctx.destination);
    whiteNoise.start(0);

    this.noiseNode = whiteNoise;
    this.gainNode = gainNode;
  }

  stopAmbient(): void {
    if (this.noiseNode) {
      try {
        (this.noiseNode as AudioBufferSourceNode).stop();
        this.noiseNode.disconnect();
      } catch {
        // Abaikan jika node sudah berhenti
      }
      this.noiseNode = null;
    }
    if (this.gainNode) {
      this.gainNode.disconnect();
      this.gainNode = null;
    }
  }

  getCurrentType(): AmbientType {
    return this.currentType;
  }

  // Nada bel lembut saat sesi selesai
  playCompletionChime(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99]; // Nada C5 - E5 - G5
    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + index * 0.15);

      gain.gain.setValueAtTime(0.15, ctx.currentTime + index * 0.15);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + index * 0.15 + 0.8,
      );

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + index * 0.15);
      osc.stop(ctx.currentTime + index * 0.15 + 0.85);
    });
  }

  // Getaran halus saat tombol ditekan (khusus Android/iOS)
  async triggerTapHaptic(): Promise<void> {
    if (Platform.OS === "web") return;
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // Abaikan pada perangkat tanpa motor getar
    }
  }

  // Getaran notifikasi saat sesi selesai (khusus Android/iOS)
  async triggerSuccessHaptic(): Promise<void> {
    if (Platform.OS === "web") return;
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // Abaikan pada perangkat tanpa motor getar
    }
  }
}

export const soundService = new SoundService();
