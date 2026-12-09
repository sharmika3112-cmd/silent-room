# SILENT ROOM

SILENT ROOM is a browser-based 2D horror survival game built with HTML, CSS, vanilla JavaScript, and the Canvas 2D API. Move through five abandoned rooms, manage the noise you make, and find each exit before the enemies catch you.

## Run the game

There are no dependencies or build steps. Open `index.html` in a modern browser, or serve the project from its root directory:

```powershell
python -m http.server 8000
```

Then visit <http://localhost:8000>. A local web server is recommended for consistent browser audio and saved progress.

## Controls

| Input | Action |
| --- | --- |
| W, A, S, D or Arrow keys | Move |
| Hold Shift while moving | Move quietly at a slower speed |
| E | Hide or leave a hiding place. Reaching the marked exit completes the room. |
| Escape | Return to the main menu |

Use the sound button in the game screen to mute or enable the synthesized ambience and effects.

## Campaign

Rooms unlock in order. Complete a room to open the next one; unlocked rooms can be replayed from **Level Select**.

1. **The Silent Beginning** — Learn to move quietly and reach the exit.
2. **Shifting Walls** — Navigate moving barriers, noisy surfaces, and two exits before time runs out.
3. **The Watcher** — Avoid the enemy's line of sight.
4. **Echoes of Fear** — Evade multiple enemies and noisy flooring with limited cover.
5. **The Final Silence** — Survive three enemies, shifting barriers, and a final countdown.

Normal movement raises noise and can attract enemies. Silent movement is slower and quieter. Use cover when it is safe, and avoid broken glass and metal where possible.

## Progress and privacy

Unlocked rooms and each room's best score are saved in this browser's local storage. The game does not send progress or gameplay data to a server. Select **Reset Progress** from the main menu or Level Select to clear the saved campaign.

## Project structure

- `index.html` — screens, menus, HUD, and script loading order.
- `style.css` — responsive layout and horror presentation.
- `js/levels.js` — room layouts, obstacles, exits, enemies, and difficulty settings.
- `js/player.js`, `js/collision.js` — player state and reusable collision handling.
- `js/noise-system.js`, `js/enemy.js`, `js/hiding-system.js` — noise, detection, and cover mechanics.
- `js/score-system.js`, `js/progress-system.js` — run scoring and browser-saved campaign progress.
- `js/audio-system.js` — synthesized audio using the Web Audio API.
- `js/game.js`, `js/main.js` — Canvas rendering, game loop, and screen navigation.

## Manual smoke test

1. Open the main menu and visit How to Play, Credits, and Level Select.
2. Start a room, move in all directions, try silent movement, and interact with cover.
3. Complete each room in order and confirm that the next room unlocks.
4. Reload the page and confirm the unlocked rooms and best scores remain saved.
5. Use Reset Progress and confirm the campaign returns to Room 1.
