// Main game setup and rendering for Phase 1.
class Game {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.context = this.canvas.getContext("2d");

    if (!this.context) {
      throw new Error("HTML5 Canvas 2D context is unavailable.");
    }

    this.currentLevel = levels[0];

    // Keep a fixed 16:9 game world. CSS scales the canvas without distortion.
    this.canvas.width = this.currentLevel.width;
    this.canvas.height = this.currentLevel.height;

    this.player = new Player(
      this.currentLevel.width / 2,
      this.currentLevel.height / 2
    );

    this.draw();
  }

  drawBackground() {
    const gradient = this.context.createRadialGradient(
      this.canvas.width / 2,
      this.canvas.height / 2,
      20,
      this.canvas.width / 2,
      this.canvas.height / 2,
      this.canvas.width * 0.7
    );
    gradient.addColorStop(0, "#1c2221");
    gradient.addColorStop(0.55, "#111414");
    gradient.addColorStop(1, "#080909");

    this.context.fillStyle = gradient;
    this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Very subtle room lines give the placeholder a readable scene.
    this.context.strokeStyle = "rgba(170, 185, 180, 0.07)";
    this.context.lineWidth = 2;
    this.context.strokeRect(40, 40, this.canvas.width - 80, this.canvas.height - 80);
  }

  draw() {
    this.drawBackground();
    this.player.draw(this.context);

    // Phase 1 display only: level name and world size.
    this.context.fillStyle = "rgba(215, 208, 197, 0.55)";
    this.context.font = "18px Georgia";
    this.context.textAlign = "center";
    this.context.fillText(this.currentLevel.name, this.canvas.width / 2, 74);
  }
}
