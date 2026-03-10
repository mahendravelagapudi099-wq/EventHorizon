/**
 * ANTI-GRAVITY PRO - v2.4 (PRO STATE CONTROL)
 * Ultimate Stability: Strict State Flow + Performance Hardening
 */

// --- CONFIGURATION ---
const CONFIG = {
  STRICT_MODE: true,          // Enforce Check-In before Check-Out
  COOLDOWN_MS: 30000,         // Duplicate prevention window
  SPREADSHEET_ID: "1VH_nmLoAj_XhHz1dYI2apyJjWyItw2yMRmq4tUsH8cE"
};

// --- 1. MAIN ENTRY POINTS ---
function doGet(e) { return handleProcess(e); }
function doPost(e) { return handleProcess(e); }

function handleProcess(e) {
  try {
    // PROTECT AGAINST MANUAL RUNS
    if (!e || !e.parameter) return resp("AntiGravity Backend is Online. Please use the Scanner App.");

    const params = e.parameter;
    const rawId = (params.student_id || "").trim();
    const mode = (params.mode || "").trim().toUpperCase();

    if (!rawId || !mode) return resp("Missing Parameters");
    if (mode !== "CHECK-IN" && mode !== "CHECK-OUT") return resp("System Error");
    
    // Normalize Student ID
    const studentId = rawId.toUpperCase();

    // 1. Master Database Lookup
    const student = findStudent(studentId);
    if (!student) {
      logToSheet(mode, studentId, null, null, "Invalid Student ID");
      return resp("Invalid Student ID");
    }

    // 2. Account Status Validation
    if (student.status !== "Active") {
      logToSheet(mode, studentId, student.name, student.branch, "Student Inactive");
      return resp("Student Inactive");
    }

    // 3. HARDENED DUPLICATE PROTECTION (Time-based cooldown)
    if (isDuplicate(mode, studentId)) {
      logToSheet(mode, studentId, student.name, student.branch, "Duplicate Blocked");
      return resp("Duplicate Blocked");
    }

    // 4. v2.4 PRO STATE CONTROL (Strict logical flow)
    console.log("=== STATE CONTROL CHECK ===");
    console.log("Mode:", mode, "Student ID:", studentId);
    const currentState = getStudentState(studentId);
    console.log("Current State:", currentState);

    if (mode === "CHECK-IN") {
      console.log("CHECK-IN flow - currentState is:", currentState);
      if (currentState === "INSIDE") {
        logToSheet(mode, studentId, student.name, student.branch, "Blocked - Already Checked In");
        console.log("BLOCKING: Already checked in");
        return resp("You are already checked in");
      }
    } else if (mode === "CHECK-OUT") {
      console.log("CHECK-OUT flow - currentState is:", currentState);
      if (currentState === "OUTSIDE") {
        const hasHistory = hasSuccessfulCheckIn(studentId);
        console.log("Has Check-In History:", hasHistory);
        if (!hasHistory) {
          logToSheet(mode, studentId, student.name, student.branch, "Blocked - No Check-In");
          console.log("BLOCKING: No check-in history");
          return resp("Cannot checkout without check-in");
        } else {
          logToSheet(mode, studentId, student.name, student.branch, "Blocked - Already Checked Out");
          console.log("BLOCKING: Already checked out");
          return resp("You have already checked out");
        }
      }
    }

    // 5. SUCCESS
    logToSheet(mode, studentId, student.name, student.branch, "Success");
    return resp("Success - " + student.name);

  } catch (err) {
    console.error("Critical Backend Error:", err);
    return resp("System Error");
  }
}

// --- 2. CORE LOGIC ---

/**
 * Performance Optimized: Reads only active range
 */
function findStudent(id) {
  const sheet = getSheet("DATA ENTRY");
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;
  
  // Only scan first 7 columns (A-G)
  const data = sheet.getRange(1, 1, lastRow, 7).getValues();
  for (let i = 1; i < data.length; i++) {
    const storedId = String(data[i][0]).trim().toUpperCase();
    if (storedId === id) {
      return { name: data[i][1], branch: data[i][3], status: data[i][6] };
    }
  }
  return null;
}

/**
 * Determines logical state by comparing timestamps
 */
function getStudentState(id) {
  console.log("=== getStudentState ===");
  console.log("Getting state for:", id);
  
  const lastIn = getLatestTimestamp("CHECK IN", id);
  const lastOut = getLatestTimestamp("CHECK OUT", id);
  
  console.log("Last CHECK-IN timestamp:", lastIn);
  console.log("Last CHECK-OUT timestamp:", lastOut);
  
  const state = (lastIn > lastOut) ? "INSIDE" : "OUTSIDE";
  console.log("Determined state:", state);
  console.log("===================");
  
  return state;
}

function getLatestTimestamp(sheetName, id) {
  // Use separate "CHECK IN" or "CHECK OUT" sheets
  const sheet = getSheet(sheetName);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 0;
  
  // Read columns: A=Timestamp, B=Student_ID, E=Status
  const data = sheet.getRange(1, 1, lastRow, 5).getValues();
  
  console.log("=== getLatestTimestamp ===");
  console.log("Sheet:", sheetName, "| Looking for ID:", id);
  console.log("Total rows:", lastRow);
  console.log("Header:", data[0]);
  
  // Start from the LAST row (most recent) and work backwards
  for (let i = data.length - 1; i >= 1; i--) {
    const rowId = String(data[i][1] || "").trim();
    const status = String(data[i][4] || "").trim();
    
    console.log("Row", i, ": ID='" + rowId + "' (looking for '" + id + "'), Status='" + status + "'");
    
    // Case-insensitive comparison
    if (rowId.toUpperCase() === id.toUpperCase()) {
      const statusClean = status.replace(/\s+/g, "").toUpperCase();
      const isSuccess = statusClean === "SUCCESS";
      
      console.log("  -> ID match! Status='" + status + "', Clean='" + statusClean + "', isSuccess=", isSuccess);
      
      if (isSuccess) {
        const timeVal = data[i][0];
        console.log("  -> Timestamp value:", timeVal);
        const time = new Date(timeVal).getTime();
        console.log("  -> Converted to ms:", time);
        if (!isNaN(time) && time > 0) {
          console.log("  -> FOUND SUCCESS at row", i, ", time=", time);
          return time;
        }
      }
    }
  }
  console.log("No SUCCESS record found for", id, "in", sheetName);
  return 0;
}

function hasSuccessfulCheckIn(id) {
  // Check the "CHECK IN" sheet for any successful check-in
  const sheet = getSheet("CHECK IN");
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;
  
  console.log("=== hasSuccessfulCheckIn ===");
  console.log("Looking for:", id, "in CHECK IN sheet");
  
  const data = sheet.getRange(1, 1, lastRow, 5).getValues();
  
  for (let i = data.length - 1; i >= 1; i--) {
    const rowId = String(data[i][1] || "").trim();
    const status = String(data[i][4] || "").trim();
    
    console.log("Row", i, ": ID=", rowId, ", Status=", status);
    
    if (rowId.toUpperCase() === id.toUpperCase() && status.toUpperCase() === "SUCCESS") {
      console.log("FOUND SUCCESSFUL CHECK-IN at row", i);
      return true;
    }
  }
  console.log("No successful CHECK-IN found for", id);
  return false;
}

function isDuplicate(mode, id) {
  // Use separate "CHECK IN" or "CHECK OUT" sheet
  const sheetName = (mode === "CHECK-IN") ? "CHECK IN" : "CHECK OUT";
  const sheet = getSheet(sheetName);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return false;
  
  // Read columns: A=Timestamp, B=Student_ID
  const data = sheet.getRange(1, 1, lastRow, 2).getValues();
  const now = new Date().getTime();
  
  console.log("Checking duplicate for", id, "in sheet:", sheetName);
  
  for (let i = data.length - 1; i >= 1; i--) {
    const rowId = String(data[i][1] || "").trim().toUpperCase();
    
    if (rowId === id) {
      const lastTime = new Date(data[i][0]).getTime();
      console.log("Found last scan at:", lastTime, "Now:", now, "Diff:", now - lastTime);
      if (!isNaN(lastTime)) {
        const isDup = (now - lastTime < CONFIG.COOLDOWN_MS);
        console.log("Is duplicate?", isDup);
        return isDup;
      }
      break;
    }
  }
  return false;
}

// --- 3. UTILITIES ---

function logToSheet(mode, id, name, branch, status) {
  // Use separate "CHECK IN" or "CHECK OUT" sheet
  const sheetName = (mode === "CHECK-IN") ? "CHECK IN" : "CHECK OUT";
  const sheet = getSheet(sheetName);
  sheet.appendRow([new Date(), id, name || "---", branch || "---", status]);
}

function getSheet(name) {
  const ss = (CONFIG.SPREADSHEET_ID) ? SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  
  // Get all available sheet names
  const allSheets = ss.getSheets().map(s => s.getName());
  console.log("Available sheets:", allSheets.join(", "));
  
  // Try exact match first
  let sheet = ss.getSheetByName(name);
  
  // If not found, try case-insensitive partial match
  if (!sheet) {
    const targetLower = name.toLowerCase().trim();
    for (const sheetName of allSheets) {
      const sLower = sheetName.toLowerCase().trim();
      // Match "check in" or "checkin" variations
      if (sLower.includes(targetLower) || targetLower.includes(sLower)) {
        sheet = ss.getSheetByName(sheetName);
        console.log("Found matching sheet:", sheetName, "for:", name);
        break;
      }
    }
  }
  
  if (!sheet) {
    console.error("Sheet not found. Looking for:", name, "Available:", allSheets);
    throw new Error("Sheet '" + name + "' not found. Available: " + allSheets.join(", "));
  }
  
  console.log("Using sheet:", sheet.getName(), "Rows:", sheet.getLastRow());
  return sheet;
}

function resp(msg) {
  return ContentService.createTextOutput(msg).setMimeType(ContentService.MimeType.TEXT);
}
