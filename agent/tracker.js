const { uIOhook, UiohookKey } = require('uiohook-napi');
const axios = require('axios');

let metrics = {
    mouse_moves: false,
    click_count: 0,
    keypress_count: 0,
    scroll_count: 0
};

let trackingInterval = null;
let currentToken = null;
let windowStart = null;

// Configuration
const API_URL = 'http://localhost:3000/activity/ingest';
const BATCH_INTERVAL_MS = 60000; // Send every 1 minute

const resetMetrics = () => {
    metrics = {
        mouse_moves: false,
        click_count: 0,
        keypress_count: 0,
        scroll_count: 0
    };
    windowStart = new Date().toISOString();
};

const sendBatch = async () => {
    if (!currentToken) return;
    const windowEnd = new Date().toISOString();

    const payload = {
        metrics: { ...metrics },
        window_start: windowStart,
        window_end: windowEnd
    };

    try {
        await axios.post(API_URL, payload, {
            headers: { Authorization: `Bearer ${currentToken}` }
        });
        console.log('Activity batch sent successfully');
    } catch (error) {
        console.error('Failed to send activity batch', error.message);
    }

    resetMetrics();
};

const onInput = (e) => {
    if (e.type === 4) { // Mouse Move
        metrics.mouse_moves = true;
    } else if (e.type === 5) { // Mouse Click
        metrics.click_count++;
    } else if (e.type === 6) { // Mouse Wheel
        metrics.scroll_count++;
    } else if (e.type === 2) { // Key Pressed (2 = KeyDown)
        metrics.keypress_count++;
    }
};

const startTracking = (token) => {
    currentToken = token;
    resetMetrics();

    // Start Hook
    uIOhook.on('input', onInput);
    uIOhook.start();

    // Start Batch Sender
    trackingInterval = setInterval(sendBatch, BATCH_INTERVAL_MS);
};

const stopTracking = () => {
    uIOhook.stop();
    uIOhook.removeListener('input', onInput);
    if (trackingInterval) clearInterval(trackingInterval);
    currentToken = null;
    resetMetrics();
};

module.exports = { startTracking, stopTracking };
