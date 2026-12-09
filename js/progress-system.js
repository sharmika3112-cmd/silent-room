const SILENT_ROOM_PROGRESS_KEY = "silentRoom.progress.v1";

class ProgressSystem {
  constructor(levelCount) {
    if (!Number.isInteger(levelCount) || levelCount < 1) {
      throw new RangeError("ProgressSystem requires at least one level.");
    }

    this.levelCount = levelCount;
    this.storageWarning = "";
    this.state = this.createInitialState();
    this.load();
  }

  createInitialState() {
    return {
      version: 1,
      unlockedLevelId: 1,
      lastPlayedLevelId: 1,
      completedLevelIds: [],
      bestScores: {}
    };
  }

  load() {
    let serialized;
    try {
      serialized = window.localStorage.getItem(SILENT_ROOM_PROGRESS_KEY);
    } catch (error) {
      this.reportStorageError("read", error);
      return;
    }
    if (serialized === null) {
      return;
    }

    let saved;
    try {
      saved = JSON.parse(serialized);
    } catch (error) {
      this.storageWarning = "SAVED PROGRESS IS DAMAGED. RESET PROGRESS TO START OVER.";
      console.error("SILENT ROOM progress could not be parsed:", error);
      return;
    }

    if (!saved || saved.version !== 1 || !Number.isInteger(saved.unlockedLevelId)) {
      this.storageWarning = "SAVED PROGRESS IS INVALID. RESET PROGRESS TO START OVER.";
      console.error("SILENT ROOM progress has an unsupported or invalid format.");
      return;
    }

    const completedFromStorage = Array.isArray(saved.completedLevelIds) ?
      saved.completedLevelIds.filter((id) =>
        Number.isInteger(id) && id >= 1 && id <= this.levelCount
      ) :
      [];
    const completedSet = new Set(completedFromStorage);
    let unlockedLevelId = 1;
    while (unlockedLevelId < this.levelCount && completedSet.has(unlockedLevelId)) {
      unlockedLevelId += 1;
    }
    const completedLevelIds = completedFromStorage.filter((id) =>
      id < unlockedLevelId || (id === this.levelCount && unlockedLevelId === this.levelCount)
    );
    const bestScores = {};
    if (saved.bestScores && typeof saved.bestScores === "object" && !Array.isArray(saved.bestScores)) {
      Object.entries(saved.bestScores).forEach(([id, score]) => {
        const levelId = Number(id);
        if (
          Number.isInteger(levelId) &&
          levelId >= 1 &&
          levelId <= this.levelCount &&
          Number.isFinite(score) &&
          score >= 0
        ) {
          bestScores[levelId] = score;
        }
      });
    }

    this.state = {
      version: 1,
      unlockedLevelId,
      lastPlayedLevelId:
        Number.isInteger(saved.lastPlayedLevelId) &&
        saved.lastPlayedLevelId >= 1 &&
        saved.lastPlayedLevelId <= unlockedLevelId ?
          saved.lastPlayedLevelId :
          unlockedLevelId,
      completedLevelIds: [...new Set(completedLevelIds)].sort((first, second) => first - second),
      bestScores
    };
  }

  isUnlocked(levelId) {
    return Number.isInteger(levelId) &&
      levelId >= 1 &&
      levelId <= this.state.unlockedLevelId;
  }

  markPlayed(levelId) {
    if (!this.isUnlocked(levelId)) {
      throw new RangeError(`Level ${levelId} is locked.`);
    }
    if (this.state.lastPlayedLevelId === levelId) {
      return true;
    }

    this.state.lastPlayedLevelId = levelId;
    return this.save();
  }

  recordRun(levelId, score, elapsed, completed) {
    if (
      !this.isUnlocked(levelId) ||
      !Number.isFinite(score) ||
      score < 0 ||
      !Number.isFinite(elapsed) ||
      elapsed < 0 ||
      typeof completed !== "boolean"
    ) {
      throw new RangeError("Cannot save an invalid or locked level result.");
    }

    const previousBest = this.state.bestScores[levelId] || 0;
    this.state.bestScores[levelId] = Math.max(previousBest, Math.floor(score));
    if (completed) {
      this.state.completedLevelIds = [...new Set([
        ...this.state.completedLevelIds,
        levelId
      ])].sort((first, second) => first - second);
      this.state.unlockedLevelId = Math.min(this.levelCount, Math.max(
        this.state.unlockedLevelId,
        levelId + 1
      ));
    }
    this.state.lastPlayedLevelId = levelId;
    return this.save();
  }

  reset() {
    this.state = this.createInitialState();
    try {
      window.localStorage.removeItem(SILENT_ROOM_PROGRESS_KEY);
      this.storageWarning = "";
      return true;
    } catch (error) {
      this.reportStorageError("reset", error);
      return false;
    }
  }

  save() {
    try {
      window.localStorage.setItem(SILENT_ROOM_PROGRESS_KEY, JSON.stringify(this.state));
      this.storageWarning = "";
      return true;
    } catch (error) {
      this.reportStorageError("save", error);
      return false;
    }
  }

  reportStorageError(operation, error) {
    const actions = {
      read: { display: "READ", log: "read" },
      save: { display: "SAVED", log: "saved" },
      reset: { display: "RESET", log: "reset" }
    }[operation];
    this.storageWarning = `PROGRESS COULD NOT BE ${actions.display} IN THIS BROWSER.`;
    console.error(`SILENT ROOM progress could not be ${actions.log}:`, error);
  }

  getSnapshot() {
    return {
      unlockedLevelId: this.state.unlockedLevelId,
      lastPlayedLevelId: this.state.lastPlayedLevelId,
      completedLevelIds: [...this.state.completedLevelIds],
      bestScores: { ...this.state.bestScores },
      bestScore: Math.max(0, ...Object.values(this.state.bestScores)),
      storageWarning: this.storageWarning
    };
  }
}
