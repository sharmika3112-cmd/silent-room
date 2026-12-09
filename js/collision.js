// Axis-separated AABB movement resolves collisions while allowing wall sliding.
class CollisionSystem {
  constructor(bounds, obstacles) {
    this.bounds = bounds;
    this.obstacles = obstacles;
  }

  moveBox(x, y, deltaX, deltaY, width, height) {
    const halfWidth = width / 2;
    const nextX = this.clamp(
      x + deltaX,
      this.bounds.left + halfWidth,
      this.bounds.right - halfWidth
    );
    if (!this.overlapsObstacle(nextX, y, width, height)) {
      x = nextX;
    }

    const nextY = this.clamp(y + deltaY, this.bounds.top + height, this.bounds.bottom);
    if (!this.overlapsObstacle(x, nextY, width, height)) {
      y = nextY;
    }

    return { x, y };
  }

  overlapsObstacle(x, y, width, height) {
    const player = {
      left: x - width / 2,
      right: x + width / 2,
      top: y - height,
      bottom: y
    };

    return this.obstacles.some((obstacle) =>
      player.left < obstacle.x + obstacle.width &&
      player.right > obstacle.x &&
      player.top < obstacle.y + obstacle.height &&
      player.bottom > obstacle.y
    );
  }

  clamp(value, minimum, maximum) {
    return Math.max(minimum, Math.min(maximum, value));
  }
}
