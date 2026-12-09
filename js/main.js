// Entry point for SILENT ROOM.
function initializeGame() {
  const game = new Game("gameCanvas");
  window.silentRoomGame = game;
}

// Start only after the HTML page and all scripts are ready.
document.addEventListener("DOMContentLoaded", initializeGame);
