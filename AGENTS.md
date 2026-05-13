# OpenCode Context: Mini Spotify Player

## Architecture & Constraints
- **Linux-Native Local Player**: This is a frameless Electron widget that controls the local desktop Spotify client via `playerctl` (MPRIS integration).
- **DO NOT use the Spotify Web API**: The user has a Spotify Free account, which explicitly blocks Web API playback control (returns `403 Forbidden`). Maintain the `child_process.exec('playerctl ...')` approach in `main.js`.
- **Host Dependency**: The app relies on the host system having `playerctl` installed. Commands are specifically targeted with `--player=spotify`.
- **Environment Context**: The user runs CachyOS (Linux) with the Hyprland window manager. It is critical that `exec` calls in Node pass `{ env: process.env }` so that `playerctl` can access the correct D-Bus session variables.

## Development Commands
- **Run the app**: `npm start` (Executes `electron .`).

## Styling & UI
- The app uses the **Catppuccin Mocha** color palette (`style.css`). Keep all UI changes consistent with this specific dark theme.
- The window is frameless, transparent, and uses `box-shadow: inset` instead of standard borders to avoid double-rendering artifacts on Linux compositors.