require('dotenv').config();
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { exec } = require('child_process');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 320,
    height: 85, // Altura reducida para eliminar el espacio extra
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: false
  });

  mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  mainWindow.loadFile('index.html');
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

// Función para ejecutar comandos de playerctl y devolver promesas
function runPlayerctl(command) {
  return new Promise((resolve, reject) => {
    exec(`playerctl --player=spotify ${command}`, { env: process.env }, (error, stdout, stderr) => {
      if (error) {
        console.error(`[Playerctl Error] command: ${command}, error: ${error.message}, stderr: ${stderr}`);
        resolve(null);
        return;
      }
      resolve(stdout.trim());
    });
  });
}

// IPC Communication with Renderer
ipcMain.handle('get-playback-state', async () => {
  try {
    const status = await runPlayerctl('status');
    if (!status) return { success: false, error: 'Spotify no encontrado' };

    const title = await runPlayerctl('metadata xesam:title');
    const artist = await runPlayerctl('metadata xesam:artist');
    
    return {
      success: true,
      data: {
        is_playing: status === 'Playing',
        item: {
          name: title || 'Desconocido',
          artist: artist || 'Desconocido'
        }
      }
    };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('control-player', async (event, action) => {
  await runPlayerctl(action);
  return { success: true };
});

// Búsqueda y reproducción usando DuckDuckGo para saltar el bloqueo de Spotify API
ipcMain.handle('search-track', async (event, query) => {
  try {
    const url = `https://html.duckduckgo.com/html/?q=site:open.spotify.com/track+${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    
    const text = await res.text();
    const match = text.match(/open\.spotify\.com\/track\/([a-zA-Z0-9]+)/);
    
    if (match) {
      const uri = `spotify:track:${match[1]}`;
      console.log(`[Search] Found: ${uri}`);
      return { success: true, uri };
    }
    
    console.log('[Search] Not found in DDG');
    return { success: false, error: 'No se encontró' };
  } catch (error) {
    console.error(`[Search Error]:`, error);
    return { success: false, error: error.message || 'Error desconocido' };
  }
});

ipcMain.handle('play-uri', async (event, uri) => {
  console.log(`[Play URI] Sending open command for: ${uri}`);
  
  // Guardamos el ID del espacio de trabajo actual (opcional, pero útil)
  await runPlayerctl(`open "${uri}"`);
  
  // Hack para Hyprland: Spotify tarda unos milisegundos en robar el foco,
  // así que bombardeamos a Hyprland para que nos devuelva el foco inmediatamente
  const returnFocus = () => exec('hyprctl dispatch focuswindow class:^(spotify-proyecto)$', { env: process.env });
  setTimeout(returnFocus, 50);
  setTimeout(returnFocus, 150);
  setTimeout(returnFocus, 300);
  setTimeout(returnFocus, 500);

  // Le damos un pequeño tiempo a Spotify para que lo procese y le damos play
  setTimeout(() => runPlayerctl('play'), 500);
  return { success: true };
});