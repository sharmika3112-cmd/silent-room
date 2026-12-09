// Coordinates hiding spots without replacing player movement or enemy hearing.
class HidingSystem {
  constructor(places) {
    this.places = places;
    this.elapsed = 0;
    this.availableAt = 0;
    this.activePlace = null;
    this.returnPosition = null;
    this.enteredAt = 0;
  }

  update(delta, player, collisionSystem) {
    this.elapsed += delta;
    if (this.activePlace && this.elapsed - this.enteredAt >= this.activePlace.maxDuration) {
      return this.exit(player, collisionSystem, "expired");
    }
    return null;
  }

  toggle(player, enemies, collisionSystem) {
    if (this.activePlace) {
      return this.exit(player, collisionSystem, "manual");
    }

    if (this.elapsed < this.availableAt) {
      return { success: false, reason: "cooldown" };
    }

    const place = this.getNearestPlace(player);
    if (!place) {
      return { success: false, reason: "no-place" };
    }

    const threats = Array.isArray(enemies) ? enemies : [enemies];
    if (threats.some((enemy) =>
      Math.hypot(enemy.x - player.x, enemy.y - player.y) < place.safeDistance
    )) {
      return { success: false, reason: "enemy-near" };
    }

    this.activePlace = place;
    this.returnPosition = { x: player.x, y: player.y };
    this.enteredAt = this.elapsed;
    player.x = place.x;
    player.y = place.y;
    player.isHidden = true;
    return { success: true, reason: "entered", place };
  }

  exit(player, collisionSystem, reason) {
    const place = this.activePlace;
    if (!place) {
      return null;
    }

    const exitPosition = this.findExitPosition(player, collisionSystem);
    player.x = exitPosition.x;
    player.y = exitPosition.y;
    player.isHidden = false;
    this.activePlace = null;
    this.returnPosition = null;
    this.availableAt = this.elapsed + place.cooldown;
    return { success: true, reason, place };
  }

  findExitPosition(player, collisionSystem) {
    const origin = this.returnPosition;
    const offsets = [
      [0, 0],
      [0, -40],
      [0, 40],
      [-40, 0],
      [40, 0],
      [0, -80],
      [0, 80],
      [-80, 0],
      [80, 0]
    ];

    for (const [offsetX, offsetY] of offsets) {
      const position = collisionSystem.moveBox(
        origin.x + offsetX,
        origin.y + offsetY,
        0,
        0,
        player.width,
        player.height
      );
      if (!collisionSystem.overlapsObstacle(position.x, position.y, player.width, player.height)) {
        return position;
      }
    }

    return collisionSystem.moveBox(
      origin.x,
      origin.y,
      0,
      0,
      player.width,
      player.height
    );
  }

  getNearestPlace(player) {
    let nearest = null;
    let nearestDistance = Infinity;
    for (const place of this.places) {
      const distance = Math.hypot(place.x - player.x, place.y - player.y);
      if (distance <= place.interactionRange && distance < nearestDistance) {
        nearest = place;
        nearestDistance = distance;
      }
    }
    return nearest;
  }

  getSnapshot(player) {
    const nearbyPlace = this.activePlace ? null : this.getNearestPlace(player);
    return {
      isHidden: Boolean(this.activePlace),
      placeId: this.activePlace ? this.activePlace.id : null,
      remaining: this.activePlace ?
        Math.max(0, this.activePlace.maxDuration - (this.elapsed - this.enteredAt)) : 0,
      cooldownRemaining: Math.max(0, this.availableAt - this.elapsed),
      nearbyPlaceId: nearbyPlace ? nearbyPlace.id : null
    };
  }
}
