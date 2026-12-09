// Tracks current sound intensity separately from the player's accumulated noise.
class NoiseSystem {
  constructor() {
    this.value = 0;
    // Intensity is normalized to 0..1; value is the decaying 0..100 meter.
    this.intensity = 0;
    this.isMoving = false;
    this.isSilent = false;
    this.normalNoiseRate = 18;
    this.silentNoiseRate = 1.5;
    this.decayRate = 13;
  }

  update(delta, isMoving, isSilent, noiseMultiplier = 1) {
    this.isMoving = isMoving;
    this.isSilent = isMoving && isSilent;

    if (isMoving) {
      const baseIntensity = this.isSilent ? 0.12 : 0.8;
      this.intensity = Math.min(1, baseIntensity * noiseMultiplier);
      const rate = this.isSilent ? this.silentNoiseRate : this.normalNoiseRate;
      this.value = this.clamp(this.value + rate * noiseMultiplier * delta);
    } else {
      this.intensity = 0;
      this.value = this.clamp(this.value - this.decayRate * delta);
    }

    return this.getLevel();
  }

  getLevel() {
    if (this.value < 34) {
      return "QUIET";
    }
    if (this.value < 67) {
      return "NOTICEABLE";
    }
    return "DANGEROUS";
  }

  getSnapshot(player) {
    return {
      value: this.value,
      intensity: this.intensity,
      isMoving: this.isMoving,
      isSilent: this.isSilent,
      isHidden: player.isHidden,
      position: { x: player.x, y: player.y }
    };
  }

  clamp(value) {
    return Math.max(0, Math.min(100, value));
  }
}
