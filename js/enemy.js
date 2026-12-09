// One patrol-capable enemy driven by level settings and the shared collision system.
class EnemyAI {
  constructor(config) {
    this.x = config.spawn.x;
    this.y = config.spawn.y;
    this.width = config.width;
    this.height = config.height;
    this.patrolPoints = config.patrolPoints;
    this.patrolSpeed = config.patrolSpeed;
    this.investigateSpeed = config.investigateSpeed;
    this.chaseSpeed = config.chaseSpeed;
    this.hearingRange = config.hearingRange;
    this.silentHearingRange = config.silentHearingRange;
    this.hearingThreshold = config.hearingThreshold;
    this.silentHearingThreshold = config.silentHearingThreshold;
    this.chaseNoiseThreshold = config.chaseNoiseThreshold;
    this.chaseRange = config.chaseRange;
    this.sightRange = config.sightRange || 0;
    this.sightHalfAngle = config.sightHalfAngle || 0;
    this.searchDuration = config.searchDuration;
    this.maxInvestigateDuration = config.maxInvestigateDuration;
    this.catchRange = config.catchRange;

    this.state = "PATROL";
    this.patrolIndex = 0;
    this.facingX = 1;
    this.isMoving = false;
    this.isSeeingPlayer = false;
    this.lastKnownNoisePosition = null;
    this.lastHeardAt = -Infinity;
    this.arrivedAt = null;
    this.elapsed = 0;
    this.caughtUntil = 0;
    this.hasCaught = false;
  }

  update(delta, noise, player, collisionSystem) {
    this.elapsed += delta;
    const seesPlayer = this.canSee(player, collisionSystem);
    this.isSeeingPlayer = seesPlayer;

    if (seesPlayer) {
      this.lastKnownNoisePosition = { x: player.x, y: player.y };
      this.lastHeardAt = this.elapsed;
      this.arrivedAt = null;
      if (this.state !== "CHASE") {
        this.setState("CHASE", "sighted", player, noise);
      }
    } else if (this.canHear(noise)) {
      this.lastKnownNoisePosition = { x: noise.position.x, y: noise.position.y };
      this.lastHeardAt = this.elapsed;
      this.arrivedAt = null;

      if (this.canChase(noise)) {
        this.setState("CHASE", "chase", player, noise);
      } else if (this.state === "PATROL" || this.state === "CHASE") {
        this.setState("INVESTIGATE", this.state === "CHASE" ? "lost" : "heard", player, noise);
      }
    }

    if (this.state === "CHASE" && !seesPlayer && !this.canChase(noise)) {
      this.setState("INVESTIGATE", "lost", player, noise);
    }

    if (this.state === "PATROL") {
      this.updatePatrol(delta, collisionSystem);
    } else if (this.state === "INVESTIGATE") {
      this.updateInvestigation(delta, player, collisionSystem, noise);
    } else {
      this.updateChase(delta, player, collisionSystem, noise);
    }
  }

  canHear(noise) {
    if (noise.isHidden || !noise.isMoving || noise.intensity <= 0) {
      return false;
    }

    const threshold = noise.isSilent ? this.silentHearingThreshold : this.hearingThreshold;
    const range = noise.isSilent ? this.silentHearingRange : this.hearingRange;
    return noise.value >= threshold && this.distanceTo(noise.position) <= range;
  }

  canSee(player, collisionSystem) {
    if (this.sightRange <= 0 || player.isHidden) {
      return false;
    }

    const origin = { x: this.x, y: this.y - this.height * 0.58 };
    const target = { x: player.x, y: player.y - player.height * 0.55 };
    const offsetX = target.x - origin.x;
    const offsetY = target.y - origin.y;
    const distance = Math.hypot(offsetX, offsetY);
    if (distance === 0 || distance > this.sightRange) {
      return false;
    }

    const facing = this.facingX || 1;
    if ((offsetX / distance) * facing < Math.cos(this.sightHalfAngle)) {
      return false;
    }

    return !collisionSystem.obstacles.some((obstacle) =>
      this.lineIntersectsRectangle(origin, target, obstacle)
    );
  }

  lineIntersectsRectangle(start, end, rectangle) {
    const deltaX = end.x - start.x;
    const deltaY = end.y - start.y;
    let entering = 0;
    let leaving = 1;
    const clip = (direction, distance) => {
      if (direction === 0) {
        return distance >= 0;
      }

      const ratio = distance / direction;
      if (direction < 0) {
        if (ratio > leaving) {
          return false;
        }
        entering = Math.max(entering, ratio);
      } else {
        if (ratio < entering) {
          return false;
        }
        leaving = Math.min(leaving, ratio);
      }
      return true;
    };

    return clip(-deltaX, start.x - rectangle.x) &&
      clip(deltaX, rectangle.x + rectangle.width - start.x) &&
      clip(-deltaY, start.y - rectangle.y) &&
      clip(deltaY, rectangle.y + rectangle.height - start.y) &&
      entering <= leaving;
  }

  canChase(noise) {
    return !noise.isHidden &&
      noise.isMoving &&
      !noise.isSilent &&
      noise.intensity >= 0.65 &&
      noise.value >= this.chaseNoiseThreshold &&
      this.distanceTo(noise.position) <= this.chaseRange;
  }

  updatePatrol(delta, collisionSystem) {
    const target = this.patrolPoints[this.patrolIndex];
    if (this.distanceTo(target) <= 5) {
      this.patrolIndex = (this.patrolIndex + 1) % this.patrolPoints.length;
    }
    this.moveToward(this.patrolPoints[this.patrolIndex], this.patrolSpeed, delta, collisionSystem);
  }

  updateInvestigation(delta, player, collisionSystem, noise) {
    const target = this.lastKnownNoisePosition;
    if (!target) {
      this.setState("PATROL", "lost", player, noise);
      return;
    }

    const distance = this.distanceTo(target);
    if (distance > 12) {
      this.arrivedAt = null;
      this.moveToward(target, this.investigateSpeed, delta, collisionSystem);
      if (this.elapsed - this.lastHeardAt > this.maxInvestigateDuration) {
        this.setState("PATROL", "lost", player, noise);
      }
      return;
    }

    this.isMoving = false;
    if (this.arrivedAt === null) {
      this.arrivedAt = this.elapsed;
    } else if (this.elapsed - this.arrivedAt >= this.searchDuration) {
      this.setState("PATROL", "lost", player, noise);
    }
  }

  updateChase(delta, player, collisionSystem, noise) {
    this.moveToward(player, this.chaseSpeed, delta, collisionSystem);
    if (!this.hasCaught && this.distanceTo(player) <= this.catchRange) {
      this.hasCaught = true;
      this.caughtUntil = this.elapsed + 2.4;
      this.emitDetection("caught", player, noise);
    }
  }

  moveToward(target, speed, delta, collisionSystem) {
    const offsetX = target.x - this.x;
    const offsetY = target.y - this.y;
    const distance = Math.hypot(offsetX, offsetY);
    if (distance <= 0.001) {
      this.isMoving = false;
      return;
    }

    const previousX = this.x;
    const previousY = this.y;
    const step = Math.min(distance, speed * delta);
    const position = collisionSystem.moveBox(
      this.x,
      this.y,
      offsetX / distance * step,
      offsetY / distance * step,
      this.width,
      this.height
    );
    this.x = position.x;
    this.y = position.y;
    this.isMoving = Math.hypot(this.x - previousX, this.y - previousY) > 0.01;
    if (this.isMoving && Math.abs(this.x - previousX) > 0.01) {
      this.facingX = Math.sign(this.x - previousX);
    }
  }

  setState(state, eventType, player, noise) {
    if (this.state === state) {
      return;
    }

    this.state = state;
    this.arrivedAt = null;
    if (state !== "CHASE") {
      this.hasCaught = false;
    }
    this.emitDetection(eventType, player, noise);
  }

  emitDetection(type, player, noise) {
    document.dispatchEvent(new CustomEvent("silentroom:detection", {
      detail: {
        type,
        state: this.state,
        enemyPosition: { x: this.x, y: this.y },
        playerPosition: { x: player.x, y: player.y },
        noiseValue: noise.value,
        noiseIntensity: noise.intensity
      }
    }));
  }

  distanceTo(position) {
    return Math.hypot(position.x - this.x, position.y - this.y);
  }

  isCatchWarningActive() {
    return this.elapsed < this.caughtUntil;
  }

  getSnapshot() {
    return {
      state: this.state,
      position: { x: this.x, y: this.y },
      lastKnownNoisePosition: this.lastKnownNoisePosition ?
        { x: this.lastKnownNoisePosition.x, y: this.lastKnownNoisePosition.y } : null,
      isSeeingPlayer: this.isSeeingPlayer,
      isMoving: this.isMoving
    };
  }

  draw(context, reducedMotion, time) {
    const idleSway = reducedMotion ? 0 : Math.sin(time * 1.2) * 0.7;
    const step = this.isMoving && !reducedMotion ? Math.sin(time * 8) * 1.6 : idleSway;

    context.save();
    context.fillStyle = "rgba(0, 0, 0, 0.72)";
    context.beginPath();
    context.ellipse(this.x, this.y - 1, 17, 5, 0, 0, Math.PI * 2);
    context.fill();

    context.translate(this.x, this.y + (this.isMoving && !reducedMotion ? Math.abs(step) * 0.35 : idleSway));
    if (this.facingX < 0) {
      context.scale(-1, 1);
    }

    context.lineCap = "round";
    context.strokeStyle = "#141513";
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(-7, -31);
    context.lineTo(-14 + step, -12);
    context.moveTo(7, -31);
    context.lineTo(14 - step, -12);
    context.stroke();
    context.strokeStyle = "rgba(143, 133, 114, 0.64)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(-7, -31);
    context.lineTo(-14 + step, -12);
    context.moveTo(7, -31);
    context.lineTo(14 - step, -12);
    context.stroke();

    context.fillStyle = "#171816";
    context.strokeStyle = "rgba(153, 143, 123, 0.78)";
    context.lineWidth = 1.4;
    context.beginPath();
    context.moveTo(-10, -37);
    context.lineTo(-13, -27);
    context.lineTo(-10, -17);
    context.lineTo(-13, -6);
    context.lineTo(-8, -9);
    context.lineTo(-3, -4);
    context.lineTo(0, -8);
    context.lineTo(6, -4);
    context.lineTo(9, -11);
    context.lineTo(12, -6);
    context.lineTo(11, -23);
    context.lineTo(8, -35);
    context.closePath();
    context.fill();
    context.stroke();

    context.fillStyle = "#10110f";
    context.beginPath();
    context.ellipse(0, -41, 10, 12, 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "rgba(161, 150, 128, 0.84)";
    context.lineWidth = 1.2;
    context.stroke();
    context.fillStyle = "rgba(198, 77, 58, 0.9)";
    context.beginPath();
    context.ellipse(-3.5, -41, 1.3, 1.1, 0, 0, Math.PI * 2);
    context.ellipse(3.5, -41, 1.3, 1.1, 0, 0, Math.PI * 2);
    context.fill();
    context.restore();

    this.drawAlert(context, reducedMotion, time);
  }

  drawAlert(context, reducedMotion, time) {
    if (this.state === "PATROL") {
      return;
    }

    const chasing = this.state === "CHASE";
    const pulse = reducedMotion ? 1 : 0.7 + Math.sin(time * (chasing ? 8 : 3.5)) * 0.3;
    const color = chasing ? `rgba(208, 55, 43, ${0.72 * pulse})` :
      `rgba(202, 157, 83, ${0.62 * pulse})`;
    context.save();
    context.strokeStyle = color;
    context.lineWidth = chasing ? 2 : 1.4;
    context.beginPath();
    context.arc(this.x, this.y - this.height - 8, chasing ? 9 : 7, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = color;
    context.textAlign = "center";
    context.font = `bold ${chasing ? 14 : 12}px Arial`;
    context.fillText(chasing ? "!" : "?", this.x, this.y - this.height - 4);
    context.restore();
  }
}
