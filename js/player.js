// A simple placeholder player object. Movement is intentionally added in a later phase.
class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 18;
  }

  draw(context) {
    context.save();

    // Soft glow beneath the placeholder.
    const glow = context.createRadialGradient(
      this.x,
      this.y,
      2,
      this.x,
      this.y,
      this.radius * 2
    );
    glow.addColorStop(0, "rgba(181, 193, 188, 0.22)");
    glow.addColorStop(1, "rgba(181, 193, 188, 0)");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(this.x, this.y, this.radius * 2, 0, Math.PI * 2);
    context.fill();

    // Placeholder body.
    context.fillStyle = "#b9c1bd";
    context.beginPath();
    context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    context.fill();

    // Small dark face marking.
    context.fillStyle = "#171919";
    context.beginPath();
    context.arc(this.x - 6, this.y - 4, 2.5, 0, Math.PI * 2);
    context.arc(this.x + 6, this.y - 4, 2.5, 0, Math.PI * 2);
    context.fill();

    context.restore();
  }
}
