# AntiGravity – Smart QR Student Access System

AntiGravity is a cloud-based QR Student Check-In / Check-Out System that uses Google Sheets as the database and Google Apps Script as the backend. It features a modern, dark-themed QR scanner UI for mobile browsers.

## 🚀 Quick Start

1. **Setup Google Sheets**: Create a spreadsheet with 3 sheets: `DATA ENTRY`, `CHECK IN CHECK OUT`, and `SCAN`.
2. **Deploy Backend**: Copy the code from `/backend` to a new Google Apps Script project.
3. **Deploy Web App**: Deploy the script as a Web App with access set to "Anyone".
4. **Configure UI**: Copy the Web App URL and paste it into `scanner/app.js`.
5. **Scan!**: Open `scanner/index.html` in your mobile browser.

## 📁 Directory Structure

- `/backend`: Google Apps Script source files (.gs).
- `/scanner`: Frontend scanner UI (HTML/CSS/JS).
- `/qr-generator`: Admin tool to generate student QR cards.
- `/docs`: Detailed setup and technical guides.

## 🛠️ Tech Stack

- **Database**: Google Sheets
- **Backend API**: Google Apps Script
- **Frontend**: Vanilla HTML5, CSS3, JavaScript
- **Libraries**: [html5-qrcode](https://github.com/mebjas/html5-qrcode), [qrcode.js](https://github.com/davidshimjs/qrcodejs)

---
© 2026 AntiGravity System
