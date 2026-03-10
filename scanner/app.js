/**
 * ANTIGRAVITY - SCANNER LOGIC
 */

// --- CONFIGURATION ---
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwnYvnXdOQhYrOeoUobIMmbdiBrYES3S68-GyRlCnhg198bt3X2rKSVd13I-JgNxco5Vw/exec"; // PASTE YOUR APPS SCRIPT WEB APP URL HERE
const IS_DEMO_MODE = !WEB_APP_URL || WEB_APP_URL.includes("YOUR_WEB_APP_URL");
const SCAN_DELAY_MS = 2000; // Slightly faster turnaround

// --- STATE ---
let isScanningAvailable = true;
let html5QrCode;

// --- DOM ELEMENTS ---
const resultStatus = document.getElementById('result-status');
const resultData = document.getElementById('result-data');
const scanMode = document.getElementById('scan-mode');
const feedbackOverlay = document.getElementById('feedback-overlay');
const feedbackTitle = document.getElementById('feedback-title');
const feedbackMsg = document.getElementById('feedback-msg');
const timerBar = document.querySelector('.timer-bar');
const networkStatus = document.getElementById('network-status');
const VERSION = "v2.0.0-PRO";

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    initScanner();
    checkSystemStatus();
    updateUIState("READY TO SCAN", "Waiting for QR code...");

    // Monitor network connection
    window.addEventListener('online', updateNetworkStatus);
    window.addEventListener('offline', updateNetworkStatus);

    document.getElementById('toggle-camera').addEventListener('click', () => {
        // Toggle camera logic (if multiple cameras exist)
        html5QrCode.stop().then(() => {
            initScanner();
        }).catch(err => console.error(err));
    });
});

/**
 * Initialize the QR Scanner
 */
function initScanner() {
    html5QrCode = new Html5Qrcode("reader");

    const config = {
        fps: 20, // Faster scan rate
        qrbox: { width: 280, height: 280 }, // Slightly larger scan box
        aspectRatio: 1.0,
        disableFlip: false // Helpful for front cameras
    };

    // Use environment camera by default
    html5QrCode.start(
        { facingMode: "environment" },
        config,
        onScanSuccess
    ).catch(err => {
        console.error("Camera start error:", err);
        resultStatus.innerText = "CAMERA ERROR";

        let errorMsg = "Please allow camera permissions.";
        if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
            errorMsg = "Browser requires HTTPS for camera access. Please use Localhost or a Secure Server.";
        }

        resultData.innerText = errorMsg;
        showFeedback("CAMERA ERROR", errorMsg, "error");
    });
}

/**
 * Executes when a QR code is detected
 */
async function onScanSuccess(decodedText) {
    if (!isScanningAvailable) return;

    // Lock scanning
    isScanningAvailable = false;

    const studentId = decodedText.trim();
    const mode = scanMode.value;

    // 1. Instant Visual Feedback
    updateUIState("CAPTURED", studentId);
    showFeedback("SCAN DETECTED", "Looking up: " + studentId, "processing");

    try {
        const response = await sendToBackend(studentId, mode);
        handleResult(response, studentId);
    } catch (err) {
        console.error("Communication Error:", err);
        showFeedback("CONNECTION FAILED", "Backend is unreachable", "error");
        updateUIState("OFFLINE", "Check internet connection");
    } finally {
        setTimeout(() => {
            isScanningAvailable = true;
            updateUIState("READY TO SCAN", "Waiting for next QR...");
        }, SCAN_DELAY_MS);
    }
}

/**
 * Sends scan data to Google Apps Script
 */
async function sendToBackend(student_id, mode) {
    if (IS_DEMO_MODE) {
        // Simulate a successful lookup for any ID starting with 'STU'
        return new Promise(resolve => {
            setTimeout(() => {
                if (student_id.toUpperCase().startsWith("STU")) {
                    resolve(`Success - Mock Student ${student_id} ${mode}`);
                } else {
                    resolve("Invalid Student ID - Use STU001, etc.");
                }
            }, 800);
        });
    }

    // Build the URL with query parameters
    const url = `${WEB_APP_URL}?student_id=${encodeURIComponent(student_id)}&mode=${encodeURIComponent(mode)}&action=scan`;

    try {
        // Use redirect: "follow" to handle GAS 302 redirects properly
        // Use no-referrer for security
        const response = await fetch(url, {
            method: 'GET',
            mode: 'cors',
            redirect: 'follow',
            referrerPolicy: 'no-referrer'
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        return await response.text();
    } catch (e) {
        console.error("Fetch error:", e);
        throw new Error("Backend unreachable: " + e.message);
    }
}

/**
 * Handles the response from the server
 */
function handleResult(response, studentId) {
    const res = response.toLowerCase();

    if (res.startsWith("success")) {
        const parts = response.split("-");
        const details = parts[1] ? parts[1].trim() : "Verified";
        showFeedback("SUCCESS", details, "success");
        updateUIState("CHECKED", details);
    }
    else if (res.includes("already") ||
        res.includes("checkout without check-in") ||
        res.includes("duplicate")) {
        // Logical state blocks or duplicates (Warning/Notice)
        showFeedback("NOTICE", response, "warning");
        updateUIState("STATUS", response);
    }
    else {
        // Hard errors (Invalid ID, Inactive, System Error)
        showFeedback("DENIED", response, "error");
        updateUIState("DENIED", response);
    }
}

/**
 * Updates the small info panel
 */
function updateUIState(status, data) {
    resultStatus.innerText = status;
    resultData.innerText = data;
}

/**
 * Shows the full-screen success/error overlay
 */
function showFeedback(title, msg, type) {
    feedbackTitle.innerText = title;
    feedbackMsg.innerText = msg;

    feedbackOverlay.className = `feedback-overlay ${type}`;
    feedbackOverlay.style.display = 'flex';

    // Restart animation
    timerBar.classList.remove('timer-active');
    void timerBar.offsetWidth; // Trigger reflow
    timerBar.classList.add('timer-active');

    setTimeout(() => {
        feedbackOverlay.style.display = 'none';
    }, 2500); // 2.5s for readability
}

/**
 * Periodically checks if the GAS backend is reachable
 */
async function checkSystemStatus() {
    if (IS_DEMO_MODE) {
        updateNetworkStatus();
        return;
    }

    try {
        const response = await fetch(WEB_APP_URL, {
            method: 'GET',
            redirect: 'follow',
            referrerPolicy: 'no-referrer'
        });

        if (response.ok || response.status === 302) {
            networkStatus.innerText = "SYSTEM ONLINE";
            networkStatus.style.borderColor = "var(--success)";
            networkStatus.style.color = "var(--success)";
        }
    } catch (e) {
        console.error("System status check error:", e);
        networkStatus.innerText = "BACKEND ERROR";
        networkStatus.style.borderColor = "var(--error)";
        networkStatus.style.color = "var(--error)";
    }
}

function updateNetworkStatus() {
    if (!navigator.onLine) {
        networkStatus.innerText = "OFFLINE";
        networkStatus.style.borderColor = "var(--error)";
        networkStatus.style.color = "var(--error)";
    } else if (IS_DEMO_MODE) {
        networkStatus.innerText = "DEMO MODE";
        networkStatus.style.borderColor = "#ffaa00";
        networkStatus.style.color = "#ffaa00";
    } else {
        networkStatus.innerText = "ONLINE";
        networkStatus.style.borderColor = "var(--success)";
        networkStatus.style.color = "var(--success)";
    }
}


