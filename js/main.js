// Entry point for SILENT ROOM.
function initializeGame() {
  const game = new Game("gameCanvas");
  window.silentRoomGame = game;

  // Menu navigation only swaps visible screens; it never reloads the page.
  document.querySelectorAll("[data-screen-target]").forEach((button) => {
    button.addEventListener("click", () => {
      showScreen(button.dataset.screenTarget);
    });
  });
  document.getElementById("nextLevelButton").addEventListener("click", () => {
    window.silentRoomGame.advanceToNextLevel();
  });
  document.getElementById("retryButton").addEventListener("click", () => {
    window.silentRoomGame.retryLevel();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !document.getElementById("menuScreen").hidden) {
      return;
    }

    if (event.key === "Escape") {
      showScreen("menu");
    }
  });
}

function showScreen(screenName) {
  const screenIds = {
    menu: "menuScreen",
    howToPlay: "howToPlayScreen",
    credits: "creditsScreen",
    game: "gameScreen",
    levelComplete: "levelCompleteScreen",
    gameOver: "gameOverScreen"
  };
  const activeScreenId = screenIds[screenName];

  if (!activeScreenId) {
    throw new Error(`Unknown SILENT ROOM screen: ${screenName}`);
  }

  Object.values(screenIds).forEach((screenId) => {
    const screen = document.getElementById(screenId);
    screen.hidden = screenId !== activeScreenId;
  });

  if (window.silentRoomGame) {
    if (screenName === "game") {
      window.silentRoomGame.start();
    } else {
      window.silentRoomGame.stop();
    }
  }
}

// Start only after the HTML page and all scripts are ready.
document.addEventListener("DOMContentLoaded", initializeGame);
