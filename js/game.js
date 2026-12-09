// Main game setup and rendering for the first playable room.
const GAME_MOVEMENT_KEYS = new Map([
  ["w", "up"],
  ["arrowup", "up"],
  ["s", "down"],
  ["arrowdown", "down"],
  ["a", "left"],
  ["arrowleft", "left"],
  ["d", "right"],
  ["arrowright", "right"],
  ["shift", "silent"],
  ["e", "interact"]
]);

class Game {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.context = this.canvas.getContext("2d");

    if (!this.context) {
      throw new Error("HTML5 Canvas 2D context is unavailable.");
    }

    this.progressSystem = new ProgressSystem(levels.length);
    const savedProgress = this.progressSystem.getSnapshot();
    this.currentLevelIndex = savedProgress.lastPlayedLevelId - 1;
    this.currentLevel = levels[this.currentLevelIndex];
    this.canvas.width = this.currentLevel.width;
    this.canvas.height = this.currentLevel.height;
    this.player = new Player(this.currentLevel.playerSpawn.x, this.currentLevel.playerSpawn.y);
    this.collisionSystem = new CollisionSystem(
      this.currentLevel.collision.bounds,
      this.currentLevel.collision.obstacles
    );
    this.shiftingWallStates = this.createShiftingWallStates();
    this.noiseSystem = new NoiseSystem();
    this.enemies = this.createEnemies();
    this.enemy = this.enemies[0];
    this.audioSystem = new AudioSystem();
    this.hidingSystem = new HidingSystem(this.currentLevel.hidingPlaces);
    this.scoreSystem = new ScoreSystem();
    this.keys = new Set();
    this.movementIndicator = document.getElementById("movementIndicator");
    this.movementState = document.getElementById("movementState");
    this.movementMode = document.getElementById("movementMode");
    this.noiseMeter = document.getElementById("noiseMeter");
    this.noiseMeterTrack = document.getElementById("noiseMeterTrack");
    this.noiseMeterFill = document.getElementById("noiseMeterFill");
    this.noiseLabel = document.getElementById("noiseLabel");
    this.noiseValue = document.getElementById("noiseValue");
    this.enemyFeedback = document.getElementById("enemyFeedback");
    this.enemyStatus = document.getElementById("enemyStatus");
    this.enemyWarning = document.getElementById("enemyWarning");
    this.playerStatus = document.getElementById("playerStatus");
    this.hidingState = document.getElementById("hidingState");
    this.floorSurfaceBlock = document.getElementById("floorSurfaceBlock");
    this.floorSurfaceName = document.getElementById("floorSurfaceName");
    this.gameMessage = document.getElementById("gameMessage");
    this.currentLevelLabel = document.getElementById("currentLevelLabel");
    this.objectiveText = document.getElementById("objectiveText");
    this.survivalTimer = document.getElementById("survivalTimer");
    this.scoreValue = document.getElementById("scoreValue");
    this.levelCountdownBlock = document.getElementById("levelCountdownBlock");
    this.countdownTimer = document.getElementById("countdownTimer");
    this.completedLevelName = document.getElementById("completedLevelName");
    this.completedLevelTitle = document.getElementById("levelCompleteTitle");
    this.completionEyebrow = document.getElementById("completionEyebrow");
    this.completedSurvivalTime = document.getElementById("completedSurvivalTime");
    this.completedScore = document.getElementById("completedScore");
    this.nextLevelButton = document.getElementById("nextLevelButton");
    this.gameOverTitle = document.getElementById("gameOverTitle");
    this.gameOverMessage = document.getElementById("gameOverMessage");
    this.audioToggleButton = document.getElementById("audioToggleButton");
    this.levelSelectList = document.getElementById("levelSelectList");
    this.campaignProgressSummary = document.getElementById("campaignProgressSummary");
    this.campaignBestScore = document.getElementById("campaignBestScore");
    this.progressWarnings = document.querySelectorAll("[data-progress-warning]");
    this.defaultGameMessage = this.currentLevel.tutorial;
    this.gameMessage.textContent = this.defaultGameMessage;
    this.objectiveText.textContent = this.currentLevel.objective;
    this.gameTime = 0;
    this.nextFootstepAt = 0;
    this.gameMessageUntil = 0;
    this.runCaught = false;
    this.runExpired = false;
    this.runLost = false;
    this.runWon = false;
    this.isLevelComplete = false;
    this.exitMessageShown = false;
    this.levelTimeRemaining = this.getLevelTimeLimit();
    this.currentLevelLabel.textContent =
      `${String(this.currentLevel.id).padStart(2, "0")} · ${this.currentLevel.name.toUpperCase()}`;
    this.lastMovementState = null;
    this.lastMovementMode = null;
    this.lastNoiseValue = null;
    this.lastNoiseLabel = null;
    this.lastEnemyDisplay = null;
    this.lastFloorSurface = null;
    this.lastCountdownText = null;
    this.lastCountdownWarning = null;
    this.lastSurvivalTime = null;
    this.lastScoreValue = null;
    this.handleDetection = this.handleDetection.bind(this);
    this.handleAudioToggle = this.handleAudioToggle.bind(this);
    this.audioToggleButton.addEventListener("click", this.handleAudioToggle);
    this.updateAudioToggle();
    this.updateMovementIndicator(false);
    this.updateMovementMode(false);
    this.updateNoiseIndicator(this.noiseSystem.getSnapshot(this.player));
    this.updateEnemyIndicator();
    this.updateHidingIndicator();
    this.updateScoreHud();
    this.updateCountdownDisplay();
    this.updateNextLevelButton();
    this.updateProgressDisplay();
    this.updateLevelSelect();

    this.animationFrame = null;
    this.isRunning = false;
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.dust = this.createDust();

    this.animate = this.animate.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handleWindowBlur = () => this.keys.clear();
    this.handleResize = () => {
      if (this.isRunning) {
        this.render(performance.now());
      }
    };
    window.addEventListener("resize", this.handleResize);
  }

  start() {
    if (this.isRunning) {
      return;
    }

    if (this.runCaught || this.runExpired || this.runLost || this.runWon || this.isLevelComplete) {
      this.resetRun();
    }

    this.progressSystem.markPlayed(this.currentLevel.id);
    this.updateProgressDisplay();
    this.isRunning = true;
    this.startAudio();
    const now = performance.now();
    this.startTime = now;
    this.lastFrameTime = now;
    document.addEventListener("keydown", this.handleKeyDown);
    document.addEventListener("keyup", this.handleKeyUp);
    document.addEventListener("silentroom:detection", this.handleDetection);
    window.addEventListener("blur", this.handleWindowBlur);
    this.canvas.focus({ preventScroll: true });
    this.render(now, 0);
    this.animationFrame = window.requestAnimationFrame(this.animate);
  }

  resetRun() {
    this.keys.clear();
    this.player = new Player(this.currentLevel.playerSpawn.x, this.currentLevel.playerSpawn.y);
    this.collisionSystem = new CollisionSystem(
      this.currentLevel.collision.bounds,
      this.currentLevel.collision.obstacles
    );
    this.shiftingWallStates = this.createShiftingWallStates();
    this.noiseSystem = new NoiseSystem();
    this.enemies = this.createEnemies();
    this.enemy = this.enemies[0];
    this.hidingSystem = new HidingSystem(this.currentLevel.hidingPlaces);
    this.scoreSystem = new ScoreSystem();
    this.gameTime = 0;
    this.nextFootstepAt = 0;
    this.gameMessageUntil = 0;
    this.runCaught = false;
    this.runExpired = false;
    this.runLost = false;
    this.runWon = false;
    this.isLevelComplete = false;
    this.exitMessageShown = false;
    this.levelTimeRemaining = this.getLevelTimeLimit();
    this.dust = this.createDust();
    this.gameMessage.textContent = this.defaultGameMessage;
    this.currentLevelLabel.textContent =
      `${String(this.currentLevel.id).padStart(2, "0")} · ${this.currentLevel.name.toUpperCase()}`;
    this.objectiveText.textContent = this.currentLevel.objective;
    this.lastMovementState = null;
    this.lastMovementMode = null;
    this.lastNoiseValue = null;
    this.lastNoiseLabel = null;
    this.lastEnemyDisplay = null;
    this.lastFloorSurface = null;
    this.lastCountdownText = null;
    this.lastCountdownWarning = null;
    this.lastHidingDisplay = null;
    this.lastSurvivalTime = null;
    this.lastScoreValue = null;
    this.updateMovementIndicator(false);
    this.updateMovementMode(false);
    this.updateNoiseIndicator(this.noiseSystem.getSnapshot(this.player));
    this.updateEnemyIndicator();
    this.updateHidingIndicator();
    this.updateScoreHud();
    this.updateCountdownDisplay();
    this.updateNextLevelButton();
  }

  stop() {
    this.isRunning = false;
    document.removeEventListener("keydown", this.handleKeyDown);
    document.removeEventListener("keyup", this.handleKeyUp);
    document.removeEventListener("silentroom:detection", this.handleDetection);
    window.removeEventListener("blur", this.handleWindowBlur);
    this.keys.clear();
    this.audioSystem.stop();
    this.player.stop();
    this.updateMovementIndicator(false);
    this.noiseSystem.update(0, false, false);
    this.updateMovementMode(false);
    this.updateNoiseIndicator(this.noiseSystem.getSnapshot(this.player));
    if (this.animationFrame !== null) {
      window.cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }
  }

  animate(now) {
    if (!this.isRunning) {
      return;
    }

    const delta = Math.min((now - this.lastFrameTime) / 1000, 0.05);
    this.lastFrameTime = now;
    this.gameTime += delta;
    if (this.levelTimeRemaining !== null) {
      this.levelTimeRemaining = Math.max(0, this.levelTimeRemaining - delta);
      this.updateCountdownDisplay();
      if (this.levelTimeRemaining <= 0) {
        this.expireRun();
        return;
      }
    }

    const wasMoving = this.player.isMoving;
    const enemyStates = this.enemies.map((enemy) => ({
      isMoving: enemy.isMoving,
      state: enemy.state
    }));
    this.updateShiftingWalls(delta);
    this.updatePlayer(delta);
    const noise = this.noiseSystem.getSnapshot(this.player);
    this.enemies.forEach((enemy) => {
      if (this.isRunning) {
        enemy.update(delta, noise, this.player, this.collisionSystem);
      }
    });
    if (!this.isRunning) {
      return;
    }
    this.scoreSystem.update(delta, this.player.isMoving && this.player.isSilent);
    this.updateScoreHud();
    this.updateEnemyIndicator();
    if (this.checkExit()) {
      return;
    }
    this.updateGameMessage();
    if (
      !this.reducedMotion ||
      wasMoving ||
      this.player.isMoving ||
      this.enemies.some((enemy, index) =>
        enemyStates[index].isMoving ||
        enemy.isMoving ||
        enemyStates[index].state !== enemy.state
      )
    ) {
      this.render(now, delta);
    }
    this.animationFrame = window.requestAnimationFrame(this.animate);
  }

  updatePlayer(delta) {
    const hideResult = this.hidingSystem.update(delta, this.player, this.collisionSystem);
    if (hideResult) {
      this.handleHidingResult(hideResult);
    }

    const horizontal = this.player.isHidden ? 0 :
      Number(this.keys.has("right")) - Number(this.keys.has("left"));
    const vertical = this.player.isHidden ? 0 :
      Number(this.keys.has("down")) - Number(this.keys.has("up"));
    this.player.update(
      horizontal,
      vertical,
      delta,
      this.collisionSystem,
      this.reducedMotion,
      this.keys.has("silent")
    );
    const surface = this.getFloorSurfaceAt(this.player.x, this.player.y);
    const noiseMultiplier = surface ? surface.noiseMultiplier : 1;
    this.noiseSystem.update(delta, this.player.isMoving, this.player.isSilent, noiseMultiplier);
    if (this.player.isMoving && this.gameTime >= this.nextFootstepAt) {
      this.audioSystem.playFootstep(this.player.isSilent);
      this.nextFootstepAt = this.gameTime + (this.player.isSilent ? 0.52 : 0.34);
    }
    const surfaceLabel = surface ? surface.label : null;
    if (this.lastFloorSurface !== surfaceLabel) {
      this.lastFloorSurface = surfaceLabel;
      this.floorSurfaceBlock.hidden = !surface;
      this.floorSurfaceName.textContent = surfaceLabel || "";
    }
    this.updateMovementIndicator(this.player.isMoving);
    this.updateMovementMode(this.player.isSilent);
    this.playerStatus.textContent = this.player.isHidden ? "HIDDEN" : "SAFE";
    this.updateNoiseIndicator(this.noiseSystem.getSnapshot(this.player));
    this.updateHidingIndicator();
  }

  // Expose the current signal and a copy of the player's position to future systems.
  getNoiseSnapshot() {
    return this.noiseSystem.getSnapshot(this.player);
  }

  getEnemySnapshot() {
    return this.enemy.getSnapshot();
  }

  getEnemiesSnapshot() {
    return this.enemies.map((enemy) => enemy.getSnapshot());
  }

  updateMovementIndicator(isMoving) {
    if (this.lastMovementState === isMoving) {
      return;
    }

    this.lastMovementState = isMoving;
    this.movementState.textContent = isMoving ? "MOVING" : "STILL";
    this.movementIndicator.classList.toggle("is-moving", isMoving);
  }

  updateMovementMode(isSilent) {
    const mode = this.player.isHidden ? "HIDDEN" : isSilent ? "SILENT" : "WALKING";
    if (this.lastMovementMode !== mode) {
      this.lastMovementMode = mode;
      this.movementMode.textContent = mode;
    }
  }

  updateNoiseIndicator(snapshot) {
    const value = Math.round(snapshot.value);
    const label = this.noiseSystem.getLevel();
    if (this.lastNoiseValue !== value) {
      this.lastNoiseValue = value;
      this.noiseMeterFill.style.width = `${value}%`;
      this.noiseValue.textContent = String(value);
      this.noiseMeterTrack.setAttribute("aria-valuenow", String(value));
      this.noiseMeterTrack.setAttribute(
        "aria-valuetext",
        `${label.charAt(0)}${label.slice(1).toLowerCase()}, ${value} percent`
      );
    }
    if (this.lastNoiseLabel !== label) {
      this.lastNoiseLabel = label;
      this.noiseLabel.textContent = label;
      this.noiseMeter.dataset.level = label.toLowerCase();
    }
  }

  updateEnemyIndicator() {
    const state = this.enemies.some((enemy) => enemy.state === "CHASE") ? "CHASE" :
      this.enemies.some((enemy) => enemy.state === "INVESTIGATE") ? "INVESTIGATE" : "PATROL";
    const caught = this.enemies.some((enemy) => enemy.isCatchWarningActive());
    const threatCount = this.enemies.length;
    const labels = {
      PATROL: ["PATROL", "UNALERTED"],
      INVESTIGATE: ["INVESTIGATE", "IT HEARD A SOUND"],
      CHASE: ["CHASE", "DANGER — THE ENEMY IS CLOSE"]
    };
    const status = labels[state];
    const warning = caught ? "IT CAUGHT YOU — RUN" : status[1];
    const display = `${state}:${caught}:${threatCount}`;
    if (this.lastEnemyDisplay !== display) {
      this.lastEnemyDisplay = display;
      this.enemyFeedback.dataset.state = state.toLowerCase();
      this.enemyFeedback.classList.toggle("is-caught", caught);
      this.enemyFeedback.querySelector(".enemy-label").textContent =
        threatCount > 1 ? `${threatCount} THREATS` : "THREAT";
      this.enemyStatus.textContent = status[0];
      this.enemyWarning.textContent = warning;
    }
  }

  updateScoreHud() {
    const snapshot = this.scoreSystem.getSnapshot();
    const totalSeconds = Math.floor(snapshot.elapsed);
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    const totalMinutes = Math.floor(totalSeconds / 60);
    const minutes = String(totalMinutes % 60).padStart(2, "0");
    const hours = Math.floor(totalMinutes / 60);
    const time = hours > 0 ?
      `${String(hours).padStart(2, "0")}:${minutes}:${seconds}` :
      `${minutes}:${seconds}`;
    const score = String(Math.floor(snapshot.score));

    if (this.lastSurvivalTime !== time) {
      this.lastSurvivalTime = time;
      this.survivalTimer.textContent = time;
    }
    if (this.lastScoreValue !== score) {
      this.lastScoreValue = score;
      this.scoreValue.textContent = score;
    }
  }

  getLevelTimeLimit() {
    return Number.isFinite(this.currentLevel.timeLimit) ? this.currentLevel.timeLimit : null;
  }

  createEnemies() {
    const difficulty = this.currentLevel.difficulty || {};
    const speedMultiplier = difficulty.enemySpeedMultiplier || 1;
    const hearingRangeMultiplier = difficulty.hearingRangeMultiplier || 1;
    const configs = this.currentLevel.enemies || [this.currentLevel.enemy];
    return configs.map((config) => new EnemyAI({
      ...config,
      patrolSpeed: config.patrolSpeed * speedMultiplier,
      investigateSpeed: config.investigateSpeed * speedMultiplier,
      chaseSpeed: config.chaseSpeed * speedMultiplier,
      hearingRange: config.hearingRange * hearingRangeMultiplier,
      silentHearingRange: config.silentHearingRange * hearingRangeMultiplier
    }));
  }

  createDust() {
    return Array.from({ length: 58 }, () => ({
      x: Math.random() * this.canvas.width,
      y: Math.random() * this.canvas.height,
      radius: 0.6 + Math.random() * 1.4,
      speed: 3 + Math.random() * 8,
      drift: -2 + Math.random() * 4,
      opacity: 0.12 + Math.random() * 0.28
    }));
  }

  createShiftingWallStates() {
    return (this.currentLevel.shiftingWalls || []).map((wall) => {
      const obstacle = this.currentLevel.collision.obstacles.find(
        (item) => item.id === wall.obstacleId
      );
      if (!obstacle) {
        throw new Error(`Unknown shifting wall obstacle: ${wall.obstacleId}`);
      }
      const start = wall.positions[0];
      obstacle.x = start.x;
      obstacle.y = start.y;
      return { config: wall, obstacle, positionIndex: 0, elapsed: 0 };
    });
  }

  updateShiftingWalls(delta) {
    this.shiftingWallStates.forEach((state) => {
      state.elapsed += delta;
      if (state.elapsed < state.config.interval) {
        return;
      }

      const nextIndex = (state.positionIndex + 1) % state.config.positions.length;
      const target = state.config.positions[nextIndex];
      const candidate = {
        x: target.x,
        y: target.y,
        width: state.obstacle.width,
        height: state.obstacle.height
      };
      const otherObstacles = this.collisionSystem.obstacles.filter(
        (obstacle) => obstacle !== state.obstacle
      );
      const actors = [
        { x: this.player.x, y: this.player.y, width: this.player.width, height: this.player.height },
        ...this.enemies.map((enemy) => ({
          x: enemy.x,
          y: enemy.y,
          width: enemy.width,
          height: enemy.height
        }))
      ];
      const blocksActor = actors.some((actor) => this.rectanglesOverlap(
        candidate,
        {
          x: actor.x - actor.width / 2,
          y: actor.y - actor.height,
          width: actor.width,
          height: actor.height
        }
      ));
      const blocksObstacle = otherObstacles.some((obstacle) =>
        this.rectanglesOverlap(candidate, obstacle)
      );

      if (blocksActor || blocksObstacle) {
        state.elapsed = state.config.interval;
        return;
      }

      state.obstacle.x = target.x;
      state.obstacle.y = target.y;
      state.positionIndex = nextIndex;
      state.elapsed = 0;
    });
  }

  rectanglesOverlap(first, second) {
    return first.x < second.x + second.width &&
      first.x + first.width > second.x &&
      first.y < second.y + second.height &&
      first.y + first.height > second.y;
  }

  getFloorSurfaceAt(x, y) {
    return (this.currentLevel.floorSurfaces || []).find((surface) =>
      x >= surface.x &&
      x <= surface.x + surface.width &&
      y >= surface.y &&
      y <= surface.y + surface.height
    ) || null;
  }

  updateCountdownDisplay() {
    const timed = this.levelTimeRemaining !== null;
    this.levelCountdownBlock.hidden = !timed;
    if (!timed) {
      return;
    }

    const totalSeconds = Math.ceil(this.levelTimeRemaining);
    const time = `${String(Math.floor(totalSeconds / 60)).padStart(2, "0")}:` +
      `${String(totalSeconds % 60).padStart(2, "0")}`;
    const warning = this.levelTimeRemaining <= 30;
    if (this.lastCountdownText !== time) {
      this.lastCountdownText = time;
      this.countdownTimer.textContent = time;
    }
    if (this.lastCountdownWarning !== warning) {
      this.lastCountdownWarning = warning;
      this.levelCountdownBlock.dataset.warning = String(warning);
    }
  }

  updateNextLevelButton() {
    const nextLevel = levels[this.currentLevelIndex + 1];
    const hasNextLevel = Boolean(nextLevel && this.progressSystem.isUnlocked(nextLevel.id));
    this.nextLevelButton.disabled = !hasNextLevel;
    this.nextLevelButton.title = hasNextLevel ?
      `Continue to ${nextLevel.name}.` :
      "There are no more available levels yet.";
  }

  updateProgressDisplay() {
    const snapshot = this.progressSystem.getSnapshot();
    this.campaignProgressSummary.textContent =
      `ROOMS UNLOCKED ${snapshot.unlockedLevelId} / ${levels.length}`;
    this.campaignBestScore.textContent = `BEST SCORE ${snapshot.bestScore}`;
    this.progressWarnings.forEach((warning) => {
      warning.hidden = !snapshot.storageWarning;
      warning.textContent = snapshot.storageWarning;
    });
  }

  updateLevelSelect() {
    const snapshot = this.progressSystem.getSnapshot();
    this.levelSelectList.replaceChildren();
    levels.forEach((level) => {
      const unlocked = this.progressSystem.isUnlocked(level.id);
      const bestScore = snapshot.bestScores[level.id];
      const completed = snapshot.completedLevelIds.includes(level.id);
      const option = document.createElement("button");
      const title = document.createElement("strong");
      const details = document.createElement("span");
      option.className = "level-option";
      option.type = "button";
      option.dataset.levelId = String(level.id);
      option.disabled = !unlocked;
      option.setAttribute("aria-pressed", String(this.currentLevel.id === level.id));
      option.title = unlocked ?
        `Play level ${level.id}: ${level.name}.` :
        "Complete the previous room to unlock this level.";
      title.textContent = `ROOM ${String(level.id).padStart(2, "0")} · ${level.name.toUpperCase()}`;
      details.textContent = !unlocked ?
        "LOCKED · COMPLETE THE PREVIOUS ROOM" :
        `${completed ? "CLEARED" : "UNLOCKED"} · BEST SCORE ${bestScore === undefined ? "—" : bestScore}`;
      option.append(title, details);
      this.levelSelectList.append(option);
    });
  }

  setCurrentLevel(levelId) {
    if (!Number.isInteger(levelId) || levelId < 1 || levelId > levels.length) {
      throw new RangeError(`Unknown SILENT ROOM level: ${levelId}`);
    }

    this.currentLevelIndex = levelId - 1;
    this.currentLevel = levels[this.currentLevelIndex];
    this.canvas.width = this.currentLevel.width;
    this.canvas.height = this.currentLevel.height;
    this.defaultGameMessage = this.currentLevel.tutorial;
    this.resetRun();
    this.updateLevelSelect();
  }

  selectLevel(levelId) {
    if (!this.progressSystem.isUnlocked(levelId)) {
      return false;
    }

    this.stop();
    this.setCurrentLevel(levelId);
    this.progressSystem.markPlayed(levelId);
    this.updateProgressDisplay();
    return true;
  }

  resetProgress() {
    this.stop();
    const persisted = this.progressSystem.reset();
    this.setCurrentLevel(1);
    this.updateProgressDisplay();
    this.updateLevelSelect();
    return persisted;
  }

  advanceToNextLevel() {
    const nextLevel = levels[this.currentLevelIndex + 1];
    if (
      !this.isLevelComplete ||
      !nextLevel ||
      !this.progressSystem.isUnlocked(nextLevel.id)
    ) {
      return false;
    }

    this.stop();
    this.setCurrentLevel(nextLevel.id);
    showScreen("game");
    return true;
  }

  retryLevel() {
    if (!this.runLost) {
      return false;
    }

    this.resetRun();
    showScreen("game");
    return true;
  }

  failRun(reason) {
    if (this.runLost || this.isLevelComplete) {
      return false;
    }

    const result = this.scoreSystem.getSnapshot();
    this.progressSystem.recordRun(this.currentLevel.id, result.score, result.elapsed, false);
    this.updateProgressDisplay();
    this.updateLevelSelect();
    this.runLost = true;
    this.runCaught = reason === "caught";
    this.runExpired = reason === "timeout";
    this.gameOverTitle.textContent = reason === "caught" ? "YOU WERE CAUGHT" : "TIME RAN OUT";
    this.gameOverMessage.textContent = reason === "caught" ?
      "The enemy found you. Retry this level or return to the menu." :
      "The room went silent. Retry this level or return to the menu.";
    this.stop();
    showScreen("gameOver");
    return true;
  }

  expireRun() {
    this.failRun("timeout");
  }

  handleDetection(event) {
    if (this.runLost || this.runExpired || this.isLevelComplete) {
      return;
    }

    const type = event.detail.type;
    if (type !== "heard" && type !== "chase" && type !== "sighted" && type !== "caught") {
      return;
    }

    this.audioSystem.playAlert(type === "chase" || type === "sighted" || type === "caught");
    this.scoreSystem.applyDetectionPenalty();
    this.updateScoreHud();
    if (type === "caught") {
      this.failRun("caught");
      return;
    }

    const warning = type === "sighted" ?
      "SPOTTED — BREAK LINE OF SIGHT!" :
      type === "chase" ?
        "DANGER — CHASE STARTED" :
        `DETECTED — SCORE -${this.scoreSystem.detectionPenalty}`;
    this.gameMessage.textContent = warning;
    this.gameMessageUntil = this.gameTime + 2.8;
  }

  checkExit() {
    const exits = this.currentLevel.exits || (this.currentLevel.exit ? [this.currentLevel.exit] : []);
    if (exits.length === 0 || this.isLevelComplete || this.runLost || this.runExpired) {
      return false;
    }

    const reachedExit = exits.some((exit) =>
      Math.hypot(exit.x - this.player.x, exit.y - this.player.y) <= exit.triggerRadius
    );
    if (!reachedExit) {
      this.exitMessageShown = false;
      return false;
    }

    if (this.runCaught) {
      if (!this.exitMessageShown) {
        this.gameMessage.textContent = "YOU WERE CAUGHT. RETURN TO THE MENU TO TRY AGAIN.";
        this.gameMessageUntil = this.gameTime + 2.8;
        this.exitMessageShown = true;
      }
      return false;
    }

    this.completeLevel();
    return true;
  }

  completeLevel() {
    if (this.runCaught || this.runLost || this.runExpired || this.isLevelComplete) {
      return;
    }

    this.isLevelComplete = true;
    this.runWon = this.currentLevelIndex === levels.length - 1;
    const result = this.scoreSystem.getSnapshot();
    this.progressSystem.recordRun(this.currentLevel.id, result.score, result.elapsed, true);
    this.updateProgressDisplay();
    this.updateLevelSelect();
    this.updateScoreHud();
    this.completedLevelName.textContent = this.currentLevel.name.toUpperCase();
    this.completedLevelTitle.textContent = this.runWon ?
      "SILENT ROOM COMPLETED" :
      `LEVEL ${this.currentLevel.id} COMPLETED`;
    this.completionEyebrow.textContent = this.runWon ?
      "YOU SURVIVED ALL FIVE ROOMS" :
      "YOU MADE IT OUT";
    this.completedSurvivalTime.textContent = this.survivalTimer.textContent;
    this.completedScore.textContent = this.scoreValue.textContent;
    this.updateNextLevelButton();
    this.stop();
    showScreen("levelComplete");
  }

  updateHidingIndicator() {
    const snapshot = this.hidingSystem.getSnapshot(this.player);
    const hidden = String(snapshot.isHidden);
    if (this.playerStatus.dataset.hidden !== hidden) {
      this.playerStatus.dataset.hidden = hidden;
      this.movementMode.dataset.hidden = hidden;
    }

    let text = "NOT HIDDEN";
    if (snapshot.isHidden) {
      text = `HIDDEN · ${Math.ceil(snapshot.remaining)}s`;
    } else if (snapshot.cooldownRemaining > 0) {
      text = `RECOVERING · ${Math.ceil(snapshot.cooldownRemaining)}s`;
    } else if (snapshot.nearbyPlaceId) {
      const place = this.hidingSystem.places.find((item) => item.id === snapshot.nearbyPlaceId);
      text = `NEAR ${place.label}`;
    }
    if (this.lastHidingDisplay !== text) {
      this.lastHidingDisplay = text;
      this.hidingState.textContent = text;
    }
  }

  toggleHiding() {
    const result = this.hidingSystem.toggle(this.player, this.enemies, this.collisionSystem);
    this.handleHidingResult(result);
    if (result.success) {
      this.keys.clear();
      this.player.stop();
      this.updateMovementIndicator(false);
      this.noiseSystem.update(0, false, false);
      this.updateMovementMode(false);
      this.playerStatus.textContent = this.player.isHidden ? "HIDDEN" : "SAFE";
      this.updateNoiseIndicator(this.noiseSystem.getSnapshot(this.player));
      this.updateHidingIndicator();
    }
  }

  handleHidingResult(result) {
    const messages = {
      entered: "YOU ARE HIDDEN. HOLD STILL.",
      manual: "YOU LEFT YOUR HIDING PLACE.",
      expired: "FORCED OUT OF HIDING — MOVE!",
      cooldown: "THAT HIDING PLACE IS RECOVERING.",
      "no-place": "NO HIDING PLACE NEARBY.",
      "enemy-near": "TOO CLOSE TO THE ENEMY TO HIDE."
    };
    if (result && messages[result.reason]) {
      this.gameMessage.textContent = messages[result.reason];
      this.gameMessageUntil = this.gameTime + 2.8;
    }
  }

  updateGameMessage() {
    if (this.gameMessageUntil > 0 && this.gameTime >= this.gameMessageUntil) {
      this.gameMessage.textContent = this.defaultGameMessage;
      this.gameMessageUntil = 0;
    }
  }

  startAudio() {
    this.audioSystem.start().catch((error) => {
      this.audioToggleButton.disabled = true;
      this.audioToggleButton.textContent = "AUDIO UNAVAILABLE";
      this.audioToggleButton.setAttribute("aria-label", "Audio unavailable");
      this.audioToggleButton.dataset.state = "unavailable";
      console.error("SILENT ROOM audio could not start:", error);
    });
  }

  handleAudioToggle() {
    const enabled = !this.audioSystem.enabled;
    this.audioSystem.setEnabled(enabled);
    this.updateAudioToggle();
    if (enabled && this.isRunning) {
      this.startAudio();
    }
  }

  updateAudioToggle() {
    this.audioToggleButton.textContent = this.audioSystem.enabled ? "SOUND ON" : "SOUND OFF";
    this.audioToggleButton.setAttribute("aria-pressed", String(this.audioSystem.enabled));
    this.audioToggleButton.setAttribute(
      "aria-label",
      this.audioSystem.enabled ? "Mute audio" : "Unmute audio"
    );
    delete this.audioToggleButton.dataset.state;
  }

  handleKeyDown(event) {
    const interactive = this.isInteractiveTarget(event.target) &&
      event.target !== this.audioToggleButton;
    if (event.altKey || event.ctrlKey || event.metaKey || interactive) {
      return;
    }

    const direction = GAME_MOVEMENT_KEYS.get(event.key.toLowerCase());
    if (direction) {
      if (direction === "interact") {
        event.preventDefault();
        if (!event.repeat) {
          this.toggleHiding();
        }
        return;
      }
      if (direction !== "silent") {
        event.preventDefault();
      }
      this.keys.add(direction);
    }
  }

  handleKeyUp(event) {
    const direction = GAME_MOVEMENT_KEYS.get(event.key.toLowerCase());
    if (direction) {
      this.keys.delete(direction);
    }
  }

  isInteractiveTarget(target) {
    return target instanceof Element &&
      target.closest("button, input, textarea, select, [contenteditable='true']") !== null;
  }

  render(now, delta = 0) {
    const time = (now - this.startTime) / 1000;
    this.drawRoom(time);
    const actors = this.enemies.map((enemy) => ({
      y: enemy.y,
      draw: () => {
        this.drawEnemyVision(enemy);
        enemy.draw(this.context, this.reducedMotion, time);
      }
    }));
    actors.push({
      y: this.player.y,
      draw: () => this.player.draw(this.context, this.reducedMotion, this.noiseSystem.intensity, time)
    });
    actors.sort((first, second) => first.y - second.y).forEach((actor) => actor.draw());
    this.drawDust(time, delta);
    this.drawVignette();

    const flickerWave = Math.sin(time * 0.47);
    const screenFlicker = this.reducedMotion ? 0 :
      flickerWave > 0.996 ? 0.045 : flickerWave > 0.988 ? 0.012 : 0;
    if (screenFlicker > 0) {
      this.context.fillStyle = `rgba(225, 222, 210, ${screenFlicker})`;
      this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  drawEnemyVision(enemy) {
    if (enemy.sightRange <= 0) {
      return;
    }

    const context = this.context;
    const originY = enemy.y - enemy.height * 0.58;
    const direction = enemy.facingX < 0 ? Math.PI : 0;
    const startAngle = direction - enemy.sightHalfAngle;
    const endAngle = direction + enemy.sightHalfAngle;
    context.save();
    context.beginPath();
    context.moveTo(enemy.x, originY);
    context.arc(enemy.x, originY, enemy.sightRange, startAngle, endAngle);
    context.closePath();
    context.fillStyle = enemy.isSeeingPlayer ?
      "rgba(157, 35, 29, 0.11)" :
      "rgba(178, 154, 111, 0.035)";
    context.fill();
    context.strokeStyle = enemy.isSeeingPlayer ?
      "rgba(195, 59, 47, 0.18)" :
      "rgba(178, 154, 111, 0.08)";
    context.lineWidth = 1;
    context.stroke();
    context.restore();
  }

  drawRoom(time) {
    const context = this.context;
    context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    context.save();
    context.scale(this.canvas.width / 960, this.canvas.height / 540);
    this.drawWalls();
    this.drawFloor();
    this.drawDoor();
    this.drawFurniture();
    this.drawBrokenLight(time);
    this.drawWarningLight(time);
    this.drawCornerShadows();
    context.restore();

    this.drawFloorSurfaces();
    this.drawHidingPlaces();
    this.drawObstacles();
    (this.currentLevel.exits || (this.currentLevel.exit ? [this.currentLevel.exit] : []))
      .forEach((exit) => this.drawExit(time, exit));
  }

  drawWalls() {
    const context = this.context;
    const wall = context.createLinearGradient(0, 0, 0, 360);
    wall.addColorStop(0, "#272826");
    wall.addColorStop(0.55, "#242522");
    wall.addColorStop(1, "#171918");
    context.fillStyle = wall;
    context.fillRect(0, 0, 960, 360);

    const light = context.createRadialGradient(490, 195, 25, 490, 195, 430);
    light.addColorStop(0, "rgba(146, 137, 112, 0.14)");
    light.addColorStop(1, "rgba(0, 0, 0, 0)");
    context.fillStyle = light;
    context.fillRect(0, 0, 960, 360);

    context.fillStyle = "rgba(5, 7, 7, 0.28)";
    context.fillRect(0, 0, 960, 30);
    context.strokeStyle = "rgba(5, 6, 6, 0.38)";
    context.lineWidth = 2;
    [92, 276, 492, 652, 864].forEach((x) => {
      context.beginPath();
      context.moveTo(x, 32);
      context.lineTo(x, 350);
      context.stroke();
    });

    context.strokeStyle = "rgba(171, 164, 143, 0.045)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(0, 128);
    context.lineTo(960, 128);
    context.moveTo(0, 268);
    context.lineTo(960, 268);
    context.stroke();

    context.fillStyle = "rgba(8, 9, 8, 0.22)";
    [[112, 96, 95, 24], [326, 202, 136, 34], [550, 76, 80, 18],
      [486, 285, 116, 22], [80, 290, 76, 28]].forEach(([x, y, rx, ry]) => {
      const stain = context.createRadialGradient(x, y, 2, x, y, rx);
      stain.addColorStop(0, "rgba(7, 8, 7, 0.28)");
      stain.addColorStop(1, "rgba(7, 8, 7, 0)");
      context.fillStyle = stain;
      context.fillRect(x - rx, y - ry, rx * 2, ry * 2);
    });

    context.strokeStyle = "rgba(8, 9, 8, 0.62)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(359, 54);
    context.lineTo(352, 82);
    context.lineTo(365, 99);
    context.lineTo(354, 124);
    context.moveTo(367, 97);
    context.lineTo(386, 112);
    context.lineTo(379, 130);
    context.moveTo(535, 211);
    context.lineTo(522, 228);
    context.lineTo(531, 244);
    context.lineTo(514, 266);
    context.stroke();

    context.fillStyle = "rgba(203, 195, 174, 0.32)";
    context.font = "italic 15px Georgia";
    context.textAlign = "center";
    context.fillText(this.currentLevel.name.toUpperCase(), 478, 88);
    context.fillStyle = "rgba(7, 8, 8, 0.38)";
    context.fillRect(340, 99, 276, 1);
  }

  drawDoor() {
    const context = this.context;
    const doorX = 695;
    const doorY = 112;
    const doorWidth = 155;
    const doorHeight = 241;
    const frame = context.createLinearGradient(doorX - 12, 0, doorX + doorWidth + 12, 0);
    frame.addColorStop(0, "#111514");
    frame.addColorStop(0.5, "#37352f");
    frame.addColorStop(1, "#101312");
    context.fillStyle = frame;
    context.fillRect(doorX - 12, doorY - 8, doorWidth + 24, doorHeight + 9);

    const wood = context.createLinearGradient(doorX, 0, doorX + doorWidth, 0);
    wood.addColorStop(0, "#25231f");
    wood.addColorStop(0.5, "#3b3329");
    wood.addColorStop(1, "#201f1b");
    context.fillStyle = wood;
    context.fillRect(doorX, doorY, doorWidth, doorHeight);

    context.strokeStyle = "rgba(6, 8, 7, 0.76)";
    context.lineWidth = 5;
    context.strokeRect(doorX + 13, doorY + 13, doorWidth - 26, 93);
    context.strokeRect(doorX + 13, doorY + 119, doorWidth - 26, 105);
    context.strokeStyle = "rgba(150, 131, 103, 0.17)";
    context.lineWidth = 1;
    context.strokeRect(doorX + 18, doorY + 18, doorWidth - 36, 83);
    context.strokeRect(doorX + 18, doorY + 124, doorWidth - 36, 95);

    context.strokeStyle = "rgba(9, 10, 9, 0.8)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(doorX + 82, doorY + 20);
    context.lineTo(doorX + 73, doorY + 49);
    context.lineTo(doorX + 89, doorY + 67);
    context.lineTo(doorX + 79, doorY + 96);
    context.lineTo(doorX + 98, doorY + 123);
    context.lineTo(doorX + 89, doorY + 155);
    context.stroke();

    context.fillStyle = "#88734f";
    context.beginPath();
    context.arc(doorX + 126, doorY + 132, 4, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "rgba(0, 0, 0, 0.72)";
    context.beginPath();
    context.arc(doorX + 126, doorY + 132, 1.8, 0, Math.PI * 2);
    context.fill();
  }

  drawExit(time, exit) {
    if (!exit) {
      return;
    }

    const context = this.context;
    const left = exit.x - exit.width / 2;
    const top = exit.y - exit.height / 2;
    const pulse = this.reducedMotion ? 0.42 : 0.34 + Math.sin(time * 1.5) * 0.08;
    context.save();
    const glow = context.createRadialGradient(exit.x, exit.y, 3, exit.x, exit.y, 92);
    glow.addColorStop(0, `rgba(131, 77, 52, ${pulse * 0.35})`);
    glow.addColorStop(1, "rgba(131, 77, 52, 0)");
    context.fillStyle = glow;
    context.fillRect(exit.x - 92, exit.y - 92, 184, 184);

    context.fillStyle = "rgba(0, 0, 0, 0.64)";
    context.beginPath();
    context.ellipse(exit.x, exit.y + exit.height * 0.48, exit.width * 0.9, 8, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#171816";
    context.fillRect(left - 5, top - 5, exit.width + 10, exit.height + 5);
    context.fillStyle = "#28251f";
    context.fillRect(left, top, exit.width, exit.height);
    context.strokeStyle = `rgba(164, 111, 76, ${pulse + 0.2})`;
    context.lineWidth = 2;
    context.strokeRect(left + 3, top + 3, exit.width - 6, exit.height - 6);
    context.fillStyle = "#181916";
    context.fillRect(left + 8, top + 9, exit.width - 16, exit.height - 16);
    context.strokeStyle = "rgba(157, 125, 87, 0.32)";
    context.lineWidth = 1;
    context.strokeRect(left + 12, top + 14, exit.width - 24, exit.height - 25);
    context.fillStyle = "#967b54";
    context.beginPath();
    context.arc(left + exit.width - 12, exit.y + 4, 2.2, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#b47d59";
    context.font = "bold 11px Arial";
    context.textAlign = "center";
    context.fillText("EXIT", exit.x, top - 9);
    context.restore();
  }

  drawFloorSurfaces() {
    const context = this.context;
    const colors = {
      gravel: "rgba(133, 111, 76, 0.1)",
      "broken-glass": "rgba(119, 139, 137, 0.12)",
      metal: "rgba(106, 115, 115, 0.1)"
    };

    (this.currentLevel.floorSurfaces || []).forEach((surface) => {
      context.fillStyle = colors[surface.id] || "rgba(105, 103, 91, 0.045)";
      context.fillRect(surface.x, surface.y, surface.width, surface.height);
      context.strokeStyle = "rgba(8, 9, 8, 0.24)";
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(surface.x, surface.y);
      context.lineTo(surface.x, surface.y + surface.height);
      context.stroke();
      if (surface.id === "broken-glass") {
        context.strokeStyle = "rgba(175, 188, 180, 0.22)";
        context.beginPath();
        for (let index = 0; index < 5; index += 1) {
          const x = surface.x + 22 + index * 39;
          const y = surface.y + 55 + (index % 2) * 70;
          context.moveTo(x, y);
          context.lineTo(x + 10, y + 3);
          context.lineTo(x + 16, y - 6);
        }
        context.stroke();
      }
    });
  }

  drawHidingPlaces() {
    const context = this.context;
    this.currentLevel.hidingPlaces.forEach((place) => {
      if (!place.visual) {
        return;
      }

      const { width, height } = place.visual;
      const left = place.x - width / 2;
      const top = place.y - height;
      context.fillStyle = "rgba(0, 0, 0, 0.58)";
      context.fillRect(left - 5, top + height - 3, width + 10, 7);
      const metal = context.createLinearGradient(left, 0, left + width, 0);
      metal.addColorStop(0, "#202320");
      metal.addColorStop(0.45, "#47473f");
      metal.addColorStop(1, "#1a1d1b");
      context.fillStyle = metal;
      context.fillRect(left, top, width, height);
      context.strokeStyle = "rgba(8, 9, 8, 0.88)";
      context.lineWidth = 2;
      context.strokeRect(left + 1, top + 1, width - 2, height - 2);
      context.strokeStyle = "rgba(177, 164, 135, 0.24)";
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(place.x, top + 3);
      context.lineTo(place.x, top + height - 3);
      context.moveTo(left + 5, top + height * 0.28);
      context.lineTo(left + width - 5, top + height * 0.28);
      context.moveTo(left + 5, top + height * 0.7);
      context.lineTo(left + width - 5, top + height * 0.7);
      context.stroke();
      context.fillStyle = "#89724d";
      context.fillRect(place.x + width * 0.23, place.y - height * 0.55, 2, 9);
    });
  }

  drawFurniture() {
    const context = this.context;
    const shadow = context.createRadialGradient(229, 350, 8, 229, 350, 150);
    shadow.addColorStop(0, "rgba(0, 0, 0, 0.5)");
    shadow.addColorStop(1, "rgba(0, 0, 0, 0)");
    context.fillStyle = shadow;
    context.fillRect(70, 265, 320, 100);

    const cabinet = context.createLinearGradient(140, 0, 315, 0);
    cabinet.addColorStop(0, "#211f1b");
    cabinet.addColorStop(0.48, "#373027");
    cabinet.addColorStop(1, "#1a1b18");
    context.fillStyle = cabinet;
    context.fillRect(145, 251, 170, 99);
    context.fillStyle = "#171816";
    context.fillRect(134, 244, 191, 12);
    context.fillRect(154, 349, 13, 16);
    context.fillRect(292, 349, 13, 16);
    context.strokeStyle = "rgba(5, 6, 5, 0.8)";
    context.lineWidth = 3;
    context.strokeRect(157, 265, 67, 70);
    context.strokeRect(233, 265, 68, 70);
    context.fillStyle = "#887858";
    context.fillRect(215, 293, 4, 12);
    context.fillRect(240, 293, 4, 12);
    context.strokeStyle = "rgba(135, 120, 94, 0.18)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(165, 273);
    context.lineTo(195, 286);
    context.lineTo(183, 301);
    context.moveTo(276, 268);
    context.lineTo(266, 283);
    context.lineTo(281, 298);
    context.stroke();

    context.fillStyle = "rgba(146, 137, 112, 0.22)";
    context.fillRect(156, 258, 143, 2);
    context.fillStyle = "rgba(8, 9, 8, 0.7)";
    context.beginPath();
    context.ellipse(340, 351, 53, 9, -0.08, 0, Math.PI * 2);
    context.fill();
  }

  drawObstacles() {
    const context = this.context;
    this.currentLevel.collision.obstacles.forEach((obstacle) => {
      if (obstacle.type === "cabinet") {
        return;
      }

      context.fillStyle = "rgba(0, 0, 0, 0.56)";
      context.beginPath();
      context.ellipse(
        obstacle.x + obstacle.width / 2,
        obstacle.y + obstacle.height,
        obstacle.width * 0.56,
        5,
        0,
        0,
        Math.PI * 2
      );
      context.fill();

      if (obstacle.type === "crate") {
        const wood = context.createLinearGradient(obstacle.x, obstacle.y, obstacle.x, obstacle.y + obstacle.height);
        wood.addColorStop(0, "#514634");
        wood.addColorStop(1, "#29271f");
        context.fillStyle = wood;
        context.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        context.strokeStyle = "rgba(9, 10, 8, 0.8)";
        context.lineWidth = 2;
        context.strokeRect(obstacle.x + 2, obstacle.y + 2, obstacle.width - 4, obstacle.height - 4);
        context.strokeStyle = "rgba(173, 151, 111, 0.35)";
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(obstacle.x + 4, obstacle.y + 4);
        context.lineTo(obstacle.x + obstacle.width - 4, obstacle.y + obstacle.height - 4);
        context.moveTo(obstacle.x + obstacle.width - 4, obstacle.y + 4);
        context.lineTo(obstacle.x + 4, obstacle.y + obstacle.height - 4);
        context.moveTo(obstacle.x + obstacle.width / 2, obstacle.y + 2);
        context.lineTo(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height - 2);
        context.stroke();
        return;
      }

      if (obstacle.type === "broken-table") {
        context.fillStyle = "#302c24";
        context.fillRect(obstacle.x, obstacle.y + 4, obstacle.width, 8);
        context.fillStyle = "#171816";
        context.fillRect(obstacle.x + 7, obstacle.y + 12, 6, obstacle.height - 12);
        context.fillRect(obstacle.x + obstacle.width - 14, obstacle.y + 12, 6, obstacle.height - 12);
        context.strokeStyle = "rgba(166, 147, 112, 0.32)";
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(obstacle.x + 6, obstacle.y + 7);
        context.lineTo(obstacle.x + obstacle.width * 0.43, obstacle.y + 9);
        context.lineTo(obstacle.x + obstacle.width * 0.55, obstacle.y + 4);
        context.lineTo(obstacle.x + obstacle.width - 5, obstacle.y + 8);
        context.stroke();
        return;
      }

      if (obstacle.type === "low-wall") {
        const stone = context.createLinearGradient(obstacle.x, obstacle.y, obstacle.x, obstacle.y + obstacle.height);
        stone.addColorStop(0, "#353531");
        stone.addColorStop(1, "#1a1c1a");
        context.fillStyle = stone;
        context.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        context.strokeStyle = "rgba(6, 8, 7, 0.8)";
        context.lineWidth = 2;
        context.strokeRect(obstacle.x + 1, obstacle.y + 1, obstacle.width - 2, obstacle.height - 2);
        context.strokeStyle = "rgba(164, 159, 143, 0.17)";
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(obstacle.x + 2, obstacle.y + obstacle.height * 0.48);
        context.lineTo(obstacle.x + obstacle.width - 2, obstacle.y + obstacle.height * 0.48);
        context.moveTo(obstacle.x + obstacle.width * 0.38, obstacle.y + 2);
        context.lineTo(obstacle.x + obstacle.width * 0.38, obstacle.y + obstacle.height * 0.48);
        context.moveTo(obstacle.x + obstacle.width * 0.7, obstacle.y + obstacle.height * 0.48);
        context.lineTo(obstacle.x + obstacle.width * 0.7, obstacle.y + obstacle.height - 2);
        context.stroke();
        return;
      }

      if (obstacle.type === "debris") {
        context.fillStyle = "#383329";
        context.strokeStyle = "rgba(8, 9, 8, 0.88)";
        context.lineWidth = 1.5;
        context.beginPath();
        context.moveTo(obstacle.x, obstacle.y + obstacle.height);
        context.lineTo(obstacle.x + obstacle.width * 0.2, obstacle.y + obstacle.height * 0.25);
        context.lineTo(obstacle.x + obstacle.width * 0.42, obstacle.y + obstacle.height * 0.72);
        context.lineTo(obstacle.x + obstacle.width * 0.64, obstacle.y);
        context.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height * 0.58);
        context.lineTo(obstacle.x + obstacle.width * 0.82, obstacle.y + obstacle.height);
        context.closePath();
        context.fill();
        context.stroke();
        return;
      }

      throw new Error(`Unknown SILENT ROOM obstacle type: ${obstacle.type}`);
    });
  }

  drawBrokenLight(time) {
    const context = this.context;
    const flicker = this.reducedMotion ? 0.62 : 0.48 + Math.sin(time * 2.4) * 0.07;
    const glow = context.createRadialGradient(482, 74, 2, 482, 74, 210);
    glow.addColorStop(0, `rgba(191, 183, 151, ${flicker * 0.13})`);
    glow.addColorStop(1, "rgba(191, 183, 151, 0)");
    context.fillStyle = glow;
    context.fillRect(270, 0, 420, 290);

    context.strokeStyle = "#101211";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(477, 0);
    context.lineTo(483, 43);
    context.stroke();
    context.fillStyle = "#171a18";
    context.beginPath();
    context.moveTo(456, 45);
    context.lineTo(509, 45);
    context.lineTo(499, 61);
    context.lineTo(466, 61);
    context.closePath();
    context.fill();
    context.fillStyle = `rgba(207, 194, 147, ${flicker})`;
    context.fillRect(468, 61, 29, 4);
    context.strokeStyle = "rgba(8, 9, 8, 0.9)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(465, 45);
    context.lineTo(472, 40);
    context.lineTo(479, 45);
    context.moveTo(501, 44);
    context.lineTo(508, 49);
    context.stroke();
  }

  drawWarningLight(time) {
    const context = this.context;
    const pulse = this.reducedMotion ? 0.65 : 0.52 + Math.sin(time * 1.25) * 0.13;
    const glow = context.createRadialGradient(872, 111, 2, 872, 111, 96);
    glow.addColorStop(0, `rgba(164, 20, 15, ${pulse * 0.5})`);
    glow.addColorStop(1, "rgba(164, 20, 15, 0)");
    context.fillStyle = glow;
    context.fillRect(770, 16, 190, 195);

    context.fillStyle = "#161817";
    context.fillRect(853, 92, 39, 37);
    context.fillStyle = "#4a1715";
    context.fillRect(858, 97, 29, 27);
    context.fillStyle = `rgba(226, 47, 31, ${pulse})`;
    context.beginPath();
    context.arc(872, 110, 7, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "rgba(241, 95, 70, 0.55)";
    context.beginPath();
    context.arc(870, 108, 2, 0, Math.PI * 2);
    context.fill();
  }

  drawFloor() {
    const context = this.context;
    const floor = context.createLinearGradient(0, 350, 0, 540);
    floor.addColorStop(0, "#252522");
    floor.addColorStop(0.3, "#1d1e1b");
    floor.addColorStop(1, "#111413");
    context.fillStyle = floor;
    context.fillRect(0, 350, 960, 190);

    context.fillStyle = "#111413";
    context.fillRect(0, 348, 960, 9);
    context.strokeStyle = "rgba(154, 145, 124, 0.17)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(0, 350);
    context.lineTo(960, 350);
    context.stroke();

    context.strokeStyle = "rgba(4, 6, 5, 0.44)";
    context.lineWidth = 2;
    [[0, 385, 960, 377], [0, 430, 960, 414], [0, 485, 960, 459]].forEach((line) => {
      context.beginPath();
      context.moveTo(line[0], line[1]);
      context.lineTo(line[2], line[3]);
      context.stroke();
    });
    context.strokeStyle = "rgba(159, 151, 132, 0.07)";
    context.lineWidth = 1;
    [[129, 358, 101, 540], [357, 358, 389, 540], [633, 358, 581, 540], [842, 358, 901, 540]].forEach((line) => {
      context.beginPath();
      context.moveTo(line[0], line[1]);
      context.lineTo(line[2], line[3]);
      context.stroke();
    });

    [[86, 450, 72], [439, 509, 94], [760, 422, 61], [551, 388, 46]].forEach(([x, y, radius]) => {
      const stain = context.createRadialGradient(x, y, 1, x, y, radius);
      stain.addColorStop(0, "rgba(4, 6, 5, 0.42)");
      stain.addColorStop(1, "rgba(4, 6, 5, 0)");
      context.fillStyle = stain;
      context.fillRect(x - radius, y - radius / 2, radius * 2, radius);
    });

    context.strokeStyle = "rgba(5, 6, 5, 0.86)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(225, 358);
    context.lineTo(218, 389);
    context.lineTo(233, 402);
    context.lineTo(206, 428);
    context.lineTo(212, 454);
    context.moveTo(218, 389);
    context.lineTo(195, 398);
    context.moveTo(665, 365);
    context.lineTo(651, 388);
    context.lineTo(667, 406);
    context.lineTo(653, 430);
    context.lineTo(671, 447);
    context.stroke();
  }

  drawCornerShadows() {
    const context = this.context;
    [[0, 210, 230], [960, 210, 230]].forEach(([x, y, radius]) => {
      const shadow = context.createRadialGradient(x, y, 3, x, y, radius);
      shadow.addColorStop(0, "rgba(0, 0, 0, 0.76)");
      shadow.addColorStop(0.46, "rgba(0, 0, 0, 0.36)");
      shadow.addColorStop(1, "rgba(0, 0, 0, 0)");
      context.fillStyle = shadow;
      context.fillRect(x === 0 ? 0 : 730, 0, 230, 430);
    });
  }

  drawDust(time, delta) {
    const context = this.context;
    context.save();
    this.dust.forEach((particle) => {
      if (!this.reducedMotion) {
        particle.y -= particle.speed * delta;
        particle.x += Math.sin(time + particle.y * 0.025) * particle.drift * delta;
        if (particle.y < 0) {
          particle.y = this.canvas.height;
          particle.x = Math.random() * this.canvas.width;
        }
        if (particle.x < 0) particle.x = this.canvas.width;
        if (particle.x > this.canvas.width) particle.x = 0;
      }

      context.fillStyle = `rgba(197, 190, 170, ${particle.opacity})`;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
    });
    context.restore();
  }

  drawVignette() {
    const context = this.context;
    const centerX = this.canvas.width / 2;
    const centerY = this.canvas.height / 2;
    const radius = Math.max(this.canvas.width, this.canvas.height) * 0.6;
    const vignette = context.createRadialGradient(
      centerX,
      centerY,
      radius * 0.19,
      centerX,
      centerY,
      radius
    );
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(0.62, "rgba(0, 0, 0, 0.2)");
    vignette.addColorStop(1, "rgba(0, 0, 0, 0.82)");
    context.fillStyle = vignette;
    context.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }
}
