/**
 * Light Defender (守卫光之城) — desktop shell.
 *
 * The whole game is one index.html (WebGL2 + WebAudio, no network). This shell exists so Steam can
 * launch a native executable: a single window, no menu, no address bar, fullscreen on F11, and the
 * same keyboard controls the browser build uses.
 */
const { app, BrowserWindow, Menu, shell, screen } = require('electron');
const path = require('path');

const GAME = path.join(__dirname, 'game', 'index.html');

// The game ships two names: English (default) and the Chinese one, picked from the OS locale.
// The window title follows the page's own document.title, so switching ?lang= in game also
// switches the title bar; this only sets the name the OS shows for the process / dock.
const NAMES = { zh: '守卫光之城', en: 'Light Defender' };
const NAME = /^zh/i.test(app.getLocale() || '') ? NAMES.zh : NAMES.en;
app.setName(NAME);

// One instance only: a second launch focuses the running window (Steam sometimes re-launches).
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  let win = null;

  app.on('second-instance', () => {
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.focus();
  });

  function createWindow() {
    const { width, height } = screen.getPrimaryDisplay().workAreaSize;
    win = new BrowserWindow({
      width: Math.min(1600, width),
      height: Math.min(900, height),
      minWidth: 960,
      minHeight: 600,
      backgroundColor: '#05070c',
      title: NAME,
      show: false,
      autoHideMenuBar: true,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        backgroundThrottling: false,
        // the game reads keyboard/mouse directly and has no need for a preload bridge
        preload: path.join(__dirname, 'preload.js'),
      },
    });

    win.once('ready-to-show', () => win.show());
    win.loadFile(GAME);

    // A game window does not navigate away: anything external goes to the system browser.
    win.webContents.setWindowOpenHandler(({ url }) => {
      if (/^https?:/i.test(url)) shell.openExternal(url);
      return { action: 'deny' };
    });
    win.webContents.on('will-navigate', (e, url) => {
      if (!url.startsWith('file://')) {
        e.preventDefault();
        if (/^https?:/i.test(url)) shell.openExternal(url);
      }
    });

    // F11 toggles fullscreen, Esc leaves it — the same habit as the browser build.
    win.webContents.on('before-input-event', (event, input) => {
      if (input.type !== 'keyDown') return;
      if (input.key === 'F11') {
        win.setFullScreen(!win.isFullScreen());
        event.preventDefault();
      } else if (input.key === 'Escape' && win.isFullScreen()) {
        win.setFullScreen(false);
        event.preventDefault();
      }
    });

    win.on('closed', () => { win = null; });
  }

  Menu.setApplicationMenu(null);
  app.whenReady().then(createWindow);
  app.on('window-all-closed', () => app.quit());
}
