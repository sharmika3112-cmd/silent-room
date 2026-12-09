// Original synthesized audio keeps the game self-contained and asset-free.
class AudioSystem {
  constructor() {
    this.context = null;
    this.masterGain = null;
    this.ambientNodes = [];
    this.enabled = true;
    this.isRequested = false;
  }

  async start() {
    if (!this.enabled) {
      return;
    }

    this.isRequested = true;
    this.ensureContext();
    if (this.context.state === "suspended") {
      await this.context.resume();
    }
    if (!this.enabled || !this.isRequested) {
      return;
    }
    if (this.context.state !== "running") {
      throw new Error("The browser did not allow SILENT ROOM audio to start.");
    }

    this.masterGain.gain.setTargetAtTime(0.38, this.context.currentTime, 0.08);
    this.startAmbient();
  }

  ensureContext() {
    if (this.context) {
      return;
    }

    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      throw new Error("Web Audio is not available in this browser.");
    }

    this.context = new AudioContextConstructor();
    this.masterGain = this.context.createGain();
    this.masterGain.gain.value = 0;
    this.masterGain.connect(this.context.destination);
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    if (!this.enabled) {
      this.isRequested = false;
      this.stopAmbient();
      if (this.masterGain && this.context) {
        this.masterGain.gain.setTargetAtTime(0, this.context.currentTime, 0.04);
      }
    }
  }

  startAmbient() {
    if (this.ambientNodes.length > 0) {
      return;
    }

    [[43, 0.035], [57, 0.018]].forEach(([frequency, volume]) => {
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.value = volume;
      oscillator.connect(gain);
      gain.connect(this.masterGain);
      oscillator.start();
      this.ambientNodes.push({ oscillator, gain });
    });
  }

  stopAmbient() {
    this.ambientNodes.forEach(({ oscillator, gain }) => {
      oscillator.stop();
      oscillator.disconnect();
      gain.disconnect();
    });
    this.ambientNodes = [];
  }

  playFootstep(isSilent) {
    this.playTone(isSilent ? 58 : 78, isSilent ? 0.025 : 0.075, 0.13, "triangle");
  }

  playAlert(isUrgent) {
    this.playTone(isUrgent ? 520 : 330, isUrgent ? 0.07 : 0.045, 0.24, "sine");
  }

  playTone(frequency, volume, duration, type) {
    if (!this.enabled || !this.context || this.context.state !== "running") {
      return;
    }

    const now = this.context.currentTime;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.52, now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(gain);
    gain.connect(this.masterGain);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  stop() {
    this.isRequested = false;
    this.stopAmbient();
    if (this.masterGain && this.context) {
      this.masterGain.gain.setTargetAtTime(0, this.context.currentTime, 0.04);
    }
  }
}
