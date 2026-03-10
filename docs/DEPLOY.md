# Deployment Guide (Google Apps Script)

Follow these steps to deploy the AntiGravity backend API.

---

## Step 1: Open Apps Script

1. Open your prepared Google Spreadsheet.
2. Go to **Extensions** > **Apps Script**.
3. Rename the project to `AntiGravity_Backend`.

## Step 2: Copy Source Code

1. Delete any existing code in `Code.gs`.
2. Copy the content from `backend/Code.gs` and paste it into the editor.
3. Create two new files in the editor (File > New > Script):
   - `Validation.gs` (paste content from `backend/Validation.gs`)
   - `SheetOps.gs` (paste content from `backend/SheetOps.gs`)
4. Save all files (Ctrl + S).

## Step 3: Deploy as Web App

1. Click the **Deploy** button (top right) > **New Deployment**.
2. Select type: **Web App**.
3. Description: `AntiGravity MVP v1`.
4. **Execute as**: Me (Your Email).
5. **Who has access**: **Anyone**. (Critical for the scanner UI to reach it).
6. Click **Deploy**.
7. Copy the **Web App URL** (it ends in `/exec`).

## Step 4: Link to Scanner UI

1. Open `antigravity/scanner/app.js` in your code editor.
2. Find the line: `const WEB_APP_URL = "YOUR_WEB_APP_URL_HERE";`
3. Replace the placeholder with the URL you copied in Step 3.
4. Save the file.

---

## Verification

1. Open `antigravity/scanner/index.html` in a web browser.
2. Open Browser DevTools (F12).
3. Scan a QR code (or point to one on your screen).
4. Watch the Network tab and the Result Panel for successful communication.

> [!WARNING]
> If you make changes to the Google Apps Script code later, you MUST create a **New Deployment** (or Manage Deployments > Edit > New Version) for the changes to take effect on the Web App URL.
