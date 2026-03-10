/**
 * ANTI-GRAVITY - SHEET OPERATIONS
 */

// --- CONFIGURATION ---
const SPREADSHEET_ID = ""; // LEAVE EMPTY if script is inside the Sheet. PASTE ID if script is standalone.

/**
 * Retrieves a sheet by its name, handles errors if missing
 */
function getSheetByName(name) {
  let ss;
  if (SPREADSHEET_ID) {
    ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  } else {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  }
  
  if (!ss) {
    throw new Error("Could not access Spreadsheet. Check ID or ensure script is container-bound.");
  }

  const sheet = ss.getSheetByName(name);
  if (!sheet) {
    throw new Error("Sheet '" + name + "' not found in Spreadsheet.");
  }
  return sheet;
}

/**
 * Appends a new scan entry to the log sheet
 * Columns: A:Timestamp, B:Student_ID, C:Name, D:Branch, E:Mode, F:Scan_Status
 */
function logScan(studentId, name, branch, mode, status) {
  const sheet = getSheetByName("CHECK IN CHECK OUT");
  const timestamp = new Date();
  
  sheet.appendRow([
    timestamp,
    studentId,
    name || "Unknown",
    branch || "N/A",
    mode,
    status
  ]);
}
