# Mini Spotify Player (Catppuccin Mocha)

This is a mini module/window for Spotify that displays the music currently playing on your Spotify account. You can skip or rewind tracks. It has a search function for music by artist or song title. It's small but functional, has a few bugs, but is still useful.

## Features
- **Linux Native:** Works by communicating directly with the system via `playerctl` (No Spotify Premium required!).
- **Global Search:** Instantly search for tracks and play them.
- **Catppuccin Mocha Theme:** A beautiful, dark, frameless and floating widget.
- **Hyprland Ready:** Designed to work smoothly on modern Wayland compositors.

## Requirements
- Node.js & npm
- `playerctl` installed on your system
- Linux OS (Tested on CachyOS / Arch based distributions)

## Installation

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd spotify_proyecto
   ```

2. Install the dependencies:
   ```bash
   npm install
   ```

3. Run the application:
   ```bash
   npm start
   ```

## Hyprland Configuration (Optional but recommended)
To make the window float and stick to all workspaces, add this to your `hyprland.conf`:

```conf
windowrule {
    name = spotify-mini
    match:class = ^(spotify-proyecto)$
    float = true
    pin = true
}
```