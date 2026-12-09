// Player movement is updated independently from its canvas rendering.
class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 22;
    this.height = 36;
    this.speed = 176;
    this.facingX = 0;
    this.facingY = 1;
    this.walkCycle = 0;
    this.walkBlend = 0;
    this.isMoving = false;
    this.isSilent = false;
    this.isHidden = false;
  }

  update(inputX, inputY, delta, collisionSystem, reducedMotion, silentMode) {
    const inputLength = Math.hypot(inputX, inputY);
    if (inputLength > 0) {
      inputX /= inputLength;
      inputY /= inputLength;
    }

    const previousX = this.x;
    const previousY = this.y;
    const speed = this.speed * (silentMode ? 0.48 : 1);
    const position = collisionSystem.moveBox(
      this.x,
      this.y,
      inputX * speed * delta,
      inputY * speed * delta,
      this.width,
      this.height
    );
    this.x = position.x;
    this.y = position.y;

    const movedX = this.x - previousX;
    const movedY = this.y - previousY;
    this.isMoving = Math.abs(movedX) + Math.abs(movedY) > 0.01;
    this.isSilent = this.isMoving && silentMode;
    if (this.isMoving) {
      if (Math.abs(movedX) > Math.abs(movedY)) {
        this.facingX = Math.sign(movedX);
        this.facingY = 0;
      } else {
        this.facingX = 0;
        this.facingY = Math.sign(movedY);
      }
    }

    this.walkBlend += ((this.isMoving ? 1 : 0) - this.walkBlend) * Math.min(1, delta * 12);
    if (this.isMoving && !reducedMotion) {
      this.walkCycle += delta * 11;
    }
  }

  stop() {
    this.isMoving = false;
    this.isSilent = false;
    this.walkBlend = 0;
  }

  draw(context, reducedMotion, noiseIntensity, time) {
    if (this.isHidden) {
      return;
    }

    const bob = !reducedMotion ? Math.sin(this.walkCycle * 2) * 1.2 * this.walkBlend : 0;
    const stride = !reducedMotion ? Math.sin(this.walkCycle) * 2.5 * this.walkBlend : 0;

    context.save();
    if (noiseIntensity > 0) {
      const pulse = reducedMotion ? 1 : 0.82 + Math.sin(time * 5) * 0.18;
      context.strokeStyle = `rgba(190, 166, 124, ${noiseIntensity * 0.48 * pulse})`;
      context.lineWidth = 1 + noiseIntensity * 1.5;
      context.beginPath();
      context.ellipse(
        this.x,
        this.y - 20,
        18 + noiseIntensity * 8,
        23 + noiseIntensity * 8,
        0,
        0,
        Math.PI * 2
      );
      context.stroke();
    }

    context.fillStyle = "rgba(0, 0, 0, 0.62)";
    context.beginPath();
    context.ellipse(this.x, this.y - 1, 13, 4, 0, 0, Math.PI * 2);
    context.fill();

    context.translate(this.x, this.y + bob);
    if (this.facingX < 0) {
      context.scale(-1, 1);
    }

    context.lineCap = "round";
    context.strokeStyle = "#171816";
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(-4, -10);
    context.lineTo(-5 - stride, -2);
    context.moveTo(4, -10);
    context.lineTo(5 + stride, -2);
    context.stroke();
    context.strokeStyle = "rgba(157, 145, 119, 0.7)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(-4, -10);
    context.lineTo(-5 - stride, -2);
    context.moveTo(4, -10);
    context.lineTo(5 + stride, -2);
    context.stroke();

    context.fillStyle = "#20211f";
    context.strokeStyle = "rgba(177, 164, 135, 0.78)";
    context.lineWidth = 1.2;
    context.beginPath();
    context.moveTo(-8, -23);
    context.lineTo(-11, -11);
    context.lineTo(-8, -7);
    context.lineTo(8, -7);
    context.lineTo(11, -13);
    context.lineTo(7, -23);
    context.lineTo(5, -27);
    context.lineTo(-5, -27);
    context.closePath();
    context.fill();
    context.stroke();

    context.fillStyle = "#121311";
    context.beginPath();
    context.ellipse(0, -28, 8, 8, 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "rgba(177, 164, 135, 0.8)";
    context.lineWidth = 1;
    context.stroke();

    if (this.facingY >= 0) {
      const faceX = this.facingX * 2;
      context.fillStyle = "#9c8b70";
      context.beginPath();
      context.ellipse(faceX, -27, 4.5, 5.2, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#171512";
      context.beginPath();
      context.arc(faceX - 1.5, -28, 0.9, 0, Math.PI * 2);
      context.arc(faceX + 1.5, -28, 0.9, 0, Math.PI * 2);
      context.fill();
    } else {
      context.strokeStyle = "rgba(177, 164, 135, 0.56)";
      context.beginPath();
      context.arc(0, -28, 5.5, Math.PI * 1.1, Math.PI * 1.9);
      context.stroke();
    }

    context.fillStyle = "#75674f";
    context.fillRect(-6, -18, 12, 2);
    context.restore();
  }
}
