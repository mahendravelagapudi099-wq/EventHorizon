/**
 * ANTI-GRAVITY - VALIDATION LOGIC
 */

/**
 * Finds a student by ID in the DATA ENTRY sheet
 * @param {string} studentId
 * @returns {object|null} Student data or null if not found
 */
function findStudentById(studentId) {
  const sheet = getSheetByName("DATA ENTRY");
  const data = sheet.getDataRange().getValues();
  
  // Skip header (i=1)
  for (let i = 1; i < data.length; i++) {
    if (data[i][0].toString() === studentId) {
      return {
        id: data[i][0],
        name: data[i][1],
        branch: data[i][3],
        status: data[i][6]
      };
    }
  }
  return null;
}

/**
 * Checks if the student scanned within the last 30 seconds
 * @param {string} studentId
 * @returns {boolean} True if duplicate
 */
function checkDuplicateScan(studentId) {
  const sheet = getSheetByName("CHECK IN CHECK OUT");
  const data = sheet.getDataRange().getValues();
  const now = new Date().getTime();
  const THRESHOLD_MS = 30 * 1000;

  // Search from bottom up
  for (let i = data.length - 1; i >= 1; i--) {
    if (data[i][1].toString() === studentId) {
      const lastScanTime = new Date(data[i][0]).getTime();
      if (now - lastScanTime < THRESHOLD_MS) {
        return true;
      }
      // Since we are moving backwards, first match is the latest
      break; 
    }
  }
  return false;
}
