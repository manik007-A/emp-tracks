const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { startTracking, stopTracking } = require('./tracker');

let mainWindow;
let isTracking = false;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 400,
        height: 600,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false // For simplicity in this demo; use preload in prod
        }
    });

    mainWindow.loadFile('index.html');
}

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    stopTracking(); // Ensure tracking stops
    if (process.platform !== 'darwin') app.quit();
});

// IPC: User Logged In
ipcMain.on('login-success', (event, { token, user }) => {
    console.log('Login success. Starting tracker...');
    isTracking = true;
    startTracking(token, user.id);
    mainWindow.loadFile('dashboard.html'); // Switch to 'Running' view
});

// IPC: User Logged Out
ipcMain.on('logout', () => {
    console.log('Logout. Stopping tracker...');
    isTracking = false;
    stopTracking();
    mainWindow.loadFile('index.html');
});
