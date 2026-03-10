# Google Sheets Setup Guide

Follow these exact steps to prepare your database for AntiGravity.

---

## 1. Create Sheets

Create a new Google Spreadsheet and rename the initial sheet to match these exactly (Case Sensitive):

1. `DATA ENTRY`
2. `CHECK IN CHECK OUT`
3. `SCAN`

---

## 2. Column Setup

### Sheet: `DATA ENTRY`

Paste these headers in row 1 (A1 to G1):

- A: `Student_ID`
- B: `Name`
- C: `Roll_No`
- D: `Branch`
- E: `Year`
- f: `Phone`
- G: `Status` (Set to "Active" for students to be able to scan)

### Sheet: `CHECK IN CHECK OUT`

Paste these headers in row 1 (A1 to F1):

- A: `Timestamp`
- B: `Student_ID`
- C: `Name`
- D: `Branch`
- E: `Mode`
- F: `Scan_Status`

---

## 3. SCAN Sheet (Analytics Dashboard)

Prepare these cells in the `SCAN` sheet for real-time KPIs:

| Label (Column A) | Formula (Column B) |
| :--- | :--- |
| **Total Students** | `=COUNTA('DATA ENTRY'!A2:A)` |
| **Active Students** | `=COUNTIF('DATA ENTRY'!G2:G,"Active")` |
| **Today's Total Scans** | `=COUNTIF('CHECK IN CHECK OUT'!A:A,TODAY())` |
| **Today's Check-Ins** | `=COUNTIFS('CHECK IN CHECK OUT'!A:A,TODAY(), 'CHECK IN CHECK OUT'!E:E,"CHECK-IN")` |
| **Today's Check-Outs** | `=COUNTIFS('CHECK IN CHECK OUT'!A:A,TODAY(), 'CHECK IN CHECK OUT'!E:E,"CHECK-OUT")` |

---

## 4. Charts & Pivot Tables (Manual)

1. **Branch-wise Distribution**: Create a Pivot Table from `DATA ENTRY` (Range A:G) with `Branch` as Row and `Count of Student_ID` as Value.
2. **Scan Velocity**: Create a Bar Chart using `Timestamp` (grouped by hour) and `Mode` from `CHECK IN CHECK OUT`.

> [!NOTE]
> Make sure your Spreadsheet Timezone (File > Settings) matches your actual timezone for accurate logging.
