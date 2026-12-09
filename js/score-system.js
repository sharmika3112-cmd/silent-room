class ScoreSystem {
  constructor() {
    this.elapsed = 0;
    this.score = 0;
    this.survivalPointsPerSecond = 10;
    this.stealthPointsPerSecond = 5;
    this.detectionPenalty = 100;
  }

  update(delta, isSilentMoving) {
    this.elapsed += delta;
    this.score += this.survivalPointsPerSecond * delta;
    if (isSilentMoving) {
      this.score += this.stealthPointsPerSecond * delta;
    }

    return this.getSnapshot();
  }

  applyDetectionPenalty() {
    this.score = Math.max(0, this.score - this.detectionPenalty);
    return this.getSnapshot();
  }

  getSnapshot() {
    return {
      elapsed: this.elapsed,
      score: this.score
    };
  }
}
