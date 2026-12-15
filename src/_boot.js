const signale = require("signale");
const {app, BrowserWindow, dialog, shell} = require("electron");
const { enable } = require('@electron/remote/main');

process.on("uncaughtException", e => {
    signale.fatal(e);
    dialog.showErrorBox("Termin4l crashed", e.message || "Cannot retrieve error message.");
    if (tty) {
        tty.close();
    }
    if (extraTtys) {
        Object.keys(extraTtys).forEach(key => {
            if (extraTtys[key] !== null) {
                extraTtys[key].close();
            }
        });
    }
    process.exit(1);
});

signale.start(`Starting Termin4l v${app.getVersion()}`);
signale.info(`With Node ${process.versions.node} and Electron ${process.versions.electron}`);
signale.info(`Renderer is Chrome ${process.versions.chrome}`);

// Launching Termin4l again (e.g. with the keyboard shortcut) opens another independent window,
// like any terminal emulator. Each instance takes its own block of tty ports (see findTtyPortBlock).
// The lock only tells the first instance apart: later ones keep Chromium's session data (caches)
// in a private temporary folder, so they don't fight over the one in userData. Chromium keeps
// writing there while shutting down, so each folder is named after its PID and removed by the
// next launch once that process is gone.
{
    const fs = require("fs"), path = require("path"), tmp = require("os").tmpdir();
    for (const dir of fs.readdirSync(tmp)) {
        const m = dir.match(/^termin4l-session-(\d+)-/);
        if (!m) continue;
        try { process.kill(Number(m[1]), 0); continue; } catch (e) { if (e.code === "EPERM") continue; }
        try { fs.rmSync(path.join(tmp, dir), {recursive: true, force: true}); } catch (e) { /* best effort */ }
    }
}
if (!app.requestSingleInstanceLock()) {
    const sessionDir = require("fs").mkdtempSync(require("path").join(require("os").tmpdir(), `termin4l-session-${process.pid}-`));
    app.setPath("sessionData", sessionDir);
    // Another window is already open: skip the boot intro and the UI entrance animations
    process.argv.push("--nointro", "--quickstart");
    signale.info(`Another Termin4l is running: opening a new window (session data in ${sessionDir})`);
}

signale.time("Startup");

const electron = require("electron");
const remoteMain = require('@electron/remote/main')
remoteMain.initialize();
const ipc = electron.ipcMain;
ipc.handle("get-cli-args", () => process.argv);
const path = require("path");
const url = require("url");
const fs = require("fs");
const which = require("which");
const getShellEnv = require("./shell-env.js");
const Terminal = require("./classes/terminal.class.js").Terminal;

ipc.on("log", (e, type, content) => {
    signale[type](content);
});

var win, tty, extraTtys;
const settingsFile = path.join(electron.app.getPath("userData"), "settings.json");
const shortcutsFile = path.join(electron.app.getPath("userData"), "shortcuts.json");
const lastWindowStateFile = path.join(electron.app.getPath("userData"), "lastWindowState.json");
const themesDir = path.join(electron.app.getPath("userData"), "themes");
const innerThemesDir = path.join(__dirname, "assets/themes");
const kblayoutsDir = path.join(electron.app.getPath("userData"), "keyboards");
const innerKblayoutsDir = path.join(__dirname, "assets/kb_layouts");
const fontsDir = path.join(electron.app.getPath("userData"), "fonts");
const innerFontsDir = path.join(__dirname, "assets/fonts");

// Unset proxy env variables to avoid connection problems on the internal websockets
// See #222
if (process.env.http_proxy) delete process.env.http_proxy;
if (process.env.https_proxy) delete process.env.https_proxy;

// Bypass GPU acceleration blocklist, trading a bit of stability for a great deal of performance, mostly on Linux
app.commandLine.appendSwitch("ignore-gpu-blocklist");
app.commandLine.appendSwitch("enable-gpu-rasterization");
app.commandLine.appendSwitch("enable-video-decode");
// On Wayland, Chromium tags the page as sRGB and converts it for the compositor's
// gamma 2.2 display description, which lifts near-black colours (#05080d is shown
// as #0d1115) and washes out the themes. Render colours as-is, like under X11.
app.commandLine.appendSwitch("disable-features", "WaylandWpColorManagerV1");

// Fix userData folder not setup on Windows
try {
    fs.mkdirSync(electron.app.getPath("userData"));
    signale.info(`Created config dir at ${electron.app.getPath("userData")}`);
} catch(e) {
    signale.info(`Base config dir is ${electron.app.getPath("userData")}`);
}
// Create default settings file
if (!fs.existsSync(settingsFile)) {
    fs.writeFileSync(settingsFile, JSON.stringify({
        // Default to the user's login shell (e.g. zsh), not always bash
        shell: (process.platform === "win32") ? "powershell.exe" : (require("os").userInfo().shell || "bash"),
        shellArgs: '',
        cwd: electron.app.getPath("home"),
        keyboard: "en-US",
        theme: "tron",
        termFontSize: 15,
        audio: true,
        audioVolume: 1.0,
        disableFeedbackAudio: false,
        clockHours: 24,
        pingAddr: "1.1.1.1",
        port: 3000,
        nointro: false,
        nocursor: false,
        forceFullscreen: true,
        windowWidth: 1280,
        windowHeight: 720,
        openDevTools: false,
        allowWindowed: false,
        excludeThreadsFromToplist: true,
        hideDotfiles: false,
        fsListView: false,
        experimentalGlobeFeatures: false,
        experimentalFeatures: false
    }, "", 4));
    signale.info(`Default settings written to ${settingsFile}`);
}
// Create default shortcuts file
if (!fs.existsSync(shortcutsFile)) {
    fs.writeFileSync(shortcutsFile, JSON.stringify([
        { type: "app", trigger: "Ctrl+Shift+C", action: "COPY", enabled: true },
        { type: "app", trigger: "Ctrl+Shift+V", action: "PASTE", enabled: true },
        { type: "app", trigger: "Ctrl+Tab", action: "NEXT_TAB", enabled: true },
        { type: "app", trigger: "Ctrl+Shift+Tab", action: "PREVIOUS_TAB", enabled: true },
        { type: "app", trigger: "Ctrl+X", action: "TAB_X", enabled: true },
        { type: "app", trigger: "Ctrl+Shift+S", action: "SETTINGS", enabled: true },
        { type: "app", trigger: "Ctrl+Shift+K", action: "SHORTCUTS", enabled: true },
        { type: "app", trigger: "Ctrl+Shift+F", action: "FUZZY_SEARCH", enabled: true },
        { type: "app", trigger: "Ctrl+Shift+L", action: "FS_LIST_VIEW", enabled: true },
        { type: "app", trigger: "Ctrl+Shift+H", action: "FS_DOTFILES", enabled: true },
        { type: "app", trigger: "Ctrl+Shift+P", action: "KB_PASSMODE", enabled: true },
        { type: "app", trigger: "Ctrl+Shift+I", action: "DEV_DEBUG", enabled: false },
        { type: "app", trigger: "Ctrl+Shift+F5", action: "DEV_RELOAD", enabled: true },
        { type: "shell", trigger: "Ctrl+Shift+Alt+Space", action: "neofetch", linebreak: true, enabled: false }
    ], "", 4));
    signale.info(`Default keymap written to ${shortcutsFile}`);
}
//Create default window state file
if(!fs.existsSync(lastWindowStateFile)) {
    fs.writeFileSync(lastWindowStateFile, JSON.stringify({
        useFullscreen: true
    }, "", 4));
    signale.info(`Default last window state written to ${lastWindowStateFile}`);
}

// Copy default themes & keyboard layouts & fonts
signale.pending("Mirroring internal assets...");
try {
    fs.mkdirSync(themesDir);
} catch(e) {
    // Folder already exists
}
fs.readdirSync(innerThemesDir).forEach(e => {
    fs.writeFileSync(path.join(themesDir, e), fs.readFileSync(path.join(innerThemesDir, e), {encoding:"utf-8"}));
});
try {
    fs.mkdirSync(kblayoutsDir);
} catch(e) {
    // Folder already exists
}
fs.readdirSync(innerKblayoutsDir).forEach(e => {
    fs.writeFileSync(path.join(kblayoutsDir, e), fs.readFileSync(path.join(innerKblayoutsDir, e), {encoding:"utf-8"}));
});
try {
    fs.mkdirSync(fontsDir);
} catch(e) {
    // Folder already exists
}
fs.readdirSync(innerFontsDir).forEach(e => {
    fs.writeFileSync(path.join(fontsDir, e), fs.readFileSync(path.join(innerFontsDir, e)));
});
// Helper commands for the app's own shells (t4l), put first in their PATH. Shell scripts:
// not on Windows. They live in userData because nothing can be executed from inside the asar.
const binDir = path.join(electron.app.getPath("userData"), "bin");
if (process.platform !== "win32") {
    try {
        fs.mkdirSync(binDir, {recursive: true});
        fs.readdirSync(path.join(__dirname, "assets", "bin")).forEach(e => {
            fs.writeFileSync(path.join(binDir, e), fs.readFileSync(path.join(__dirname, "assets", "bin", e)), {mode: 0o755});
            fs.chmodSync(path.join(binDir, e), 0o755);
        });
    } catch (e) {
        signale.warn("Could not install the t4l helper command:", e.message);
    }
}
// Shell integration for zsh (Ctrl+A selects the command line): loaded through ZDOTDIR, see assets/shell/zsh
const zshIntegrationDir = path.join(electron.app.getPath("userData"), "shell", "zsh");
let zshIntegration = false;
if (process.platform !== "win32") {
    try {
        fs.mkdirSync(zshIntegrationDir, {recursive: true});
        const src = path.join(__dirname, "assets", "shell", "zsh");
        fs.writeFileSync(path.join(zshIntegrationDir, ".zshenv"), fs.readFileSync(path.join(src, "zshenv")));
        fs.writeFileSync(path.join(zshIntegrationDir, "t4l.zsh"), fs.readFileSync(path.join(src, "t4l.zsh")));
        zshIntegration = true;
    } catch (e) {
        signale.warn("Could not install the zsh integration:", e.message);
    }
}

// Version history logging
const versionHistoryPath = path.join(electron.app.getPath("userData"), "versions_log.json");
var versionHistory = fs.existsSync(versionHistoryPath) ? require(versionHistoryPath) : {};
var version = app.getVersion();
if (typeof versionHistory[version] === "undefined") {
	versionHistory[version] = {
		firstSeen: Date.now(),
		lastSeen: Date.now()
	};
} else {
	versionHistory[version].lastSeen = Date.now();
}
fs.writeFileSync(versionHistoryPath, JSON.stringify(versionHistory, 0, 2), {encoding:"utf-8"});

function createWindow(settings) {
    signale.info("Creating window...");

    let display;
    if (!isNaN(settings.monitor)) {
        display = electron.screen.getAllDisplays()[settings.monitor] || electron.screen.getPrimaryDisplay();
    } else {
        display = electron.screen.getPrimaryDisplay();
    }
    let {x, y, width: displayWidth, height: displayHeight} = display.bounds;

    let winWidth, winHeight, winX, winY;
    if (settings.forceFullscreen) {
        winWidth = displayWidth + 1;
        winHeight = displayHeight + 1;
        winX = x;
        winY = y;
    } else if (settings.allowWindowed) {
        winWidth = Number(settings.windowWidth) || 1280;
        winHeight = Number(settings.windowHeight) || 720;
        if (winWidth > displayWidth) winWidth = displayWidth;
        if (winHeight > displayHeight) winHeight = displayHeight;
        winX = x + Math.floor((displayWidth - winWidth) / 2);
        winY = y + Math.floor((displayHeight - winHeight) / 2);
    } else {
        winWidth = displayWidth + 1;
        winHeight = displayHeight + 1;
        winX = x;
        winY = y;
    }

    win = new BrowserWindow({
        title: "Termin4l",
        x: winX,
        y: winY,
        width: winWidth,
        height: winHeight,
        show: false,
        resizable: true,
        movable: settings.allowWindowed || false,
        fullscreen: settings.forceFullscreen || false,
        autoHideMenuBar: true,
        frame: settings.allowWindowed || false,
        backgroundColor: '#000000',
        webPreferences: {
            devTools: true,
            contextIsolation: false,
            backgroundThrottling: false,
            webSecurity: true,
            nodeIntegration: true,
            nodeIntegrationInSubFrames: false,
            allowRunningInsecureContent: false,
            experimentalFeatures: settings.experimentalFeatures || false
        }
    });

    enable(win.webContents);

    win.loadURL(url.format({
        pathname: path.join(__dirname, 'ui.html'),
        protocol: 'file:',
        slashes: true
    }));

    signale.complete("Frontend window created!");
    win.show();
    if (settings.openDevTools) {
        try {
            win.webContents.openDevTools({ mode: 'detach' });
            signale.info('Browser devtools opened (detach mode)');
        } catch (e) {
            signale.warn('Could not open devtools:', e.message || e);
        }
    }
    if (!settings.allowWindowed) {
        // On Wayland, a non-resizable fullscreen window gets the (invisible) resize
        // borders added to its size and overflows the screen (e.g. 2624x1524 on a
        // 2560x1440 display). A fullscreen window can't be resized anyway.
        if (!settings.forceFullscreen) win.setResizable(false);
    } else if (!require(lastWindowStateFile)["useFullscreen"]) {
        win.setFullScreen(false);
    }

    signale.watch("Waiting for frontend connection...");
}

// Terminal back-ends listen on a block of ports: the main TTY uses `base`,
// extra tabs use base+2 .. base+5. Find the first free block so a busy port
// (e.g. another eDEX-like app on 3000) doesn't crash startup.
function isPortFree(port) {
    return new Promise(resolve => {
        const srv = require("net").createServer();
        srv.once("error", () => resolve(false));
        srv.once("listening", () => srv.close(() => resolve(true)));
        srv.listen(port);
    });
}
async function findTtyPortBlock(base) {
    for (let p = base; p < base + 100; p += 10) {
        const block = [p, p+2, p+3, p+4, p+5];
        if ((await Promise.all(block.map(isPortFree))).every(Boolean)) return p;
    }
    throw new Error(`No free ports for the terminal between ${base} and ${base+99}`);
}

app.on('ready', async () => {
    signale.pending(`Loading settings file...`);
    let settings = require(settingsFile);
    // CLI overrides: allow starting windowed with `--windowed` or `-w`
    const cliArgs = process.argv.slice(2);
    if (cliArgs.includes('--windowed') || cliArgs.includes('-w')) {
        signale.info('CLI: --windowed detected; launching windowed');
        settings.forceFullscreen = false;
        settings.allowWindowed = true;
    }
    if (cliArgs.includes('--devtools') || cliArgs.includes('-d')) {
        signale.info('CLI: --devtools detected; opening browser devtools');
        settings.openDevTools = true;
    }
    signale.pending(`Resolving shell path...`);
    settings.shell = await which(settings.shell).catch(e => { throw(e) });
    signale.info(`Shell found at ${settings.shell}`);
    signale.success(`Settings loaded!`);

    if (!require("fs").existsSync(settings.cwd)) throw new Error("Configured cwd path does not exist.");

    // See #366
    let cleanEnv = await getShellEnv(settings.shell).catch(e => { throw e; });

    Object.assign(cleanEnv, {
        TERM: "xterm-256color",
        COLORTERM: "truecolor",
        TERM_PROGRAM: "Termin4l",
        TERM_PROGRAM_VERSION: app.getVersion(),
        TERMIN4L_SETTINGS: settingsFile
    }, settings.env);
    if (process.platform !== "win32") {
        cleanEnv.PATH = cleanEnv.PATH ? `${binDir}:${cleanEnv.PATH}` : binDir;
    }
    if (zshIntegration && path.basename(settings.shell) === "zsh") {
        if (typeof cleanEnv.ZDOTDIR === "string") cleanEnv.T4L_ORIG_ZDOTDIR = cleanEnv.ZDOTDIR;
        cleanEnv.ZDOTDIR = zshIntegrationDir;
        // Alert red of the theme (same as the UI's --color_red), for unknown commands in syntax highlighting
        try {
            const theme = JSON.parse(fs.readFileSync(path.join(themesDir, settings.theme + ".json"), {encoding: "utf-8"}));
            const red = (theme.colors && typeof theme.colors.red === "string") ? theme.colors.red : "#ff0000";
            if (/^#[0-9a-fA-F]{6}$/.test(red)) cleanEnv.T4L_COLOR_ALERT = red;
        } catch (e) {
            // No theme file: keep the plugin's own colour
        }
    }

    const configuredPort = Number(settings.port) || 3000;
    const ttyPort = await findTtyPortBlock(configuredPort);
    if (ttyPort !== configuredPort) signale.warn(`Port ${configuredPort} is busy, using ${ttyPort} instead`);
    ipc.handle("get-tty-port", () => ttyPort);

    signale.pending(`Creating new terminal process on port ${ttyPort}`);
    tty = new Terminal({
        role: "server",
        shell: settings.shell,
        params: settings.shellArgs || '',
        cwd: settings.cwd,
        env: cleanEnv,
        port: ttyPort
    });
    signale.success(`Terminal back-end initialized!`);
    tty.onclosed = (code, signal) => {
        tty.ondisconnected = () => {};
        signale.complete("Terminal exited", code, signal);
        app.quit();
    };
    tty.onopened = () => {
        signale.success("Connected to frontend!");
        signale.timeEnd("Startup");
    };
    tty.onresized = (cols, rows) => {
        signale.info("Resized TTY to ", cols, rows);
    };
    tty.ondisconnected = () => {
        signale.error("Lost connection to frontend");
        signale.watch("Waiting for frontend connection...");
    };

    // Support for multithreaded systeminformation calls
    signale.pending("Starting multithreaded calls controller...");
    require("./_multithread.js");

    createWindow(settings);

    // Support for more terminals, used for creating tabs (currently limited to 4 extra terms)
    extraTtys = {};
    let basePort = ttyPort + 2;

    for (let i = 0; i < 4; i++) {
        extraTtys[basePort+i] = null;
    }

    ipc.on("ttyspawn", (e, arg) => {
        let port = null;
        Object.keys(extraTtys).forEach(key => {
            if (extraTtys[key] === null && port === null) {
                extraTtys[key] = {};
                port = key;
            }
        });

        if (port === null) {
            signale.error("TTY spawn denied (Reason: exceeded max TTYs number)");
            e.sender.send("ttyspawn-reply", "ERROR: max number of ttys reached");
        } else {
            signale.pending(`Creating new TTY process on port ${port}`);
            let term = new Terminal({
                role: "server",
                shell: settings.shell,
                params: settings.shellArgs || '',
                cwd: tty.tty._cwd || settings.cwd,
                env: cleanEnv,
                port: port
            });
            signale.success(`New terminal back-end initialized at ${port}`);
            term.onclosed = (code, signal) => {
                term.ondisconnected = () => {};
                term.wss.close();
                signale.complete(`TTY exited at ${port}`, code, signal);
                extraTtys[term.port] = null;
                term = null;
            };
            term.onopened = pid => {
                signale.success(`TTY ${port} connected to frontend (process PID ${pid})`);
            };
            term.onresized = () => {};
            term.ondisconnected = () => {
                term.onclosed = () => {};
                term.close();
                term.wss.close();
                extraTtys[term.port] = null;
                term = null;
            };

            extraTtys[port] = term;
            e.sender.send("ttyspawn-reply", "SUCCESS: "+port);
        }
    });

    // Backend support for theme and keyboard hotswitch
    let themeOverride = null;
    let kbOverride = null;
    ipc.on("getThemeOverride", (e, arg) => {
        e.sender.send("getThemeOverride", themeOverride);
    });
    ipc.on("getKbOverride", (e, arg) => {
        e.sender.send("getKbOverride", kbOverride);
    });
    ipc.on("setThemeOverride", (e, arg) => {
        themeOverride = arg;
    });
    ipc.on("setKbOverride", (e, arg) => {
        kbOverride = arg;
    });
});

app.on('web-contents-created', (e, contents) => {
    // Prevent creating more than one window
    contents.on('new-window', (e, url) => {
        e.preventDefault();
        shell.openExternal(url);
    });

    // Prevent loading something else than the UI
    contents.on('will-navigate', (e, url) => {
        if (url !== contents.getURL()) e.preventDefault();
    });
});

// After suspend the GPU may come back with stale canvases: have the UI repaint the terminals
app.whenReady().then(() => {
    electron.powerMonitor.on("resume", () => {
        signale.info("System resumed: repainting terminals");
        if (win && !win.isDestroyed()) win.webContents.send("system-resume");
    });
});

app.on('window-all-closed', () => {
    signale.info("All windows closed");
    app.quit();
});

app.on('before-quit', () => {
    tty.close();
    Object.keys(extraTtys).forEach(key => {
        if (extraTtys[key] !== null) {
            extraTtys[key].close();
        }
    });
    signale.complete("Shutting down...");
});
