# Google Sheets Setup Instructions

This dashboard requires Google Sheets integration to read attendance data and save comments. Follow these steps to set it up:

## Option 1: Using Google Apps Script (Recommended)

### Step 1: Create a Google Apps Script Web App

1. Open your Google Sheet with attendance data
2. Go to **Extensions** → **Apps Script**
3. Replace the default code with the following:

```javascript
// Configuration
const SHEET_NAME = 'AttendanceLog'; // Change to your sheet name
const COMMENTS_SHEET_NAME = 'Comments'; // Sheet for storing comments

function doGet(e) {
  const action = e.parameter.action;
  
  if (action === 'getAttendance') {
    return getAttendanceData();
  }
  
  return ContentService.createTextOutput(JSON.stringify({ error: 'Invalid action' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  const action = data.action;
  
  if (action === 'saveComment') {
    return saveComment(data.employeeId, data.comment, data.timestamp);
  }
  
  return ContentService.createTextOutput(JSON.stringify({ error: 'Invalid action' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function getAttendanceData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ error: 'Sheet not found' }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const rows = data.slice(1);
  
  const result = rows.map(row => {
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = row[index] || '';
    });
    return obj;
  });
  
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

function saveComment(employeeId, comment, timestamp) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(COMMENTS_SHEET_NAME);
  
  // Create Comments sheet if it doesn't exist
  if (!sheet) {
    sheet = ss.insertSheet(COMMENTS_SHEET_NAME);
    sheet.appendRow(['employee_id', 'comment', 'timestamp']);
  }
  
  // Check if comment exists for this employee
  const data = sheet.getDataRange().getValues();
  let rowIndex = -1;
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] == employeeId) {
      rowIndex = i + 1;
      break;
    }
  }
  
  if (rowIndex > 0) {
    // Update existing comment
    sheet.getRange(rowIndex, 2).setValue(comment);
    sheet.getRange(rowIndex, 3).setValue(timestamp);
  } else {
    // Add new comment
    sheet.appendRow([employeeId, comment, timestamp]);
  }
  
  return ContentService.createTextOutput(JSON.stringify({ success: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

### Step 2: Deploy the Web App

1. Click **Deploy** → **New deployment**
2. Click the gear icon ⚙️ next to "Select type" and choose **Web app**
3. Set:
   - **Description**: "Attendance Dashboard API"
   - **Execute as**: "Me"
   - **Who has access**: "Anyone" (or "Anyone with Google account" as per assignment)
4. Click **Deploy**
5. Copy the **Web app URL**

### Step 3: Update the React App

1. Open `src/services/googleSheetsService.js`
2. Replace `YOUR_APPS_SCRIPT_URL` with your Web app URL from Step 2

## Option 2: Using Google Sheets API (Alternative)

If you prefer to use the Google Sheets API directly:

1. Enable Google Sheets API in Google Cloud Console
2. Create API credentials
3. Update `src/services/googleSheetsService.js` with your Sheet ID and API key
4. Use the `fetchFromPublicSheet` function

## Data Format

Your Google Sheet should have the following columns:
- `employee_id`
- `weekly_distinct_i` (or `weekly_distinct_`)
- `absences`
- `badge_week_nur` (or `badge_week_n`)
- `badge_month_nf` (or `badge_month_n`)
- `badge_year`

## Testing

After setup, the dashboard will:
1. Load attendance data from your Google Sheet
2. Display employee cards with aggregated metrics
3. Allow saving comments that are stored in the Comments sheet
4. Show a chart visualizing attendance data

