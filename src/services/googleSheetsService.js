import axios from 'axios';

// Configuration - Update these with your Google Sheet details
const GOOGLE_SHEET_ID = 'YOUR_SHEET_ID'; // Replace with your Google Sheet ID
const GOOGLE_APPS_SCRIPT_URL = 'YOUR_APPS_SCRIPT_URL'; // Replace with your Google Apps Script web app URL

/**
 * Fetch attendance data from Google Sheets
 * This function works with Google Apps Script web app endpoint
 * The Google Apps Script should expose a doGet() function that returns JSON
 */
export const fetchAttendanceData = async () => {
  // Check if URL is configured
  if (!GOOGLE_APPS_SCRIPT_URL || GOOGLE_APPS_SCRIPT_URL === 'YOUR_APPS_SCRIPT_URL') {
    console.warn('Google Apps Script URL not configured. Please update src/services/googleSheetsService.js');
    throw new Error('Google Sheets service not configured. Please set up your Google Apps Script URL.');
  }

  try {
    // Option 1: Using Google Apps Script (Recommended for this assignment)
    const response = await axios.get(`${GOOGLE_APPS_SCRIPT_URL}?action=getAttendance`);
    
    // Ensure we return an array
    if (Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && Array.isArray(response.data.data)) {
      return response.data.data;
    } else if (response.data && Array.isArray(response.data.values)) {
      return response.data.values;
    } else {
      console.warn('Unexpected data format from Google Sheets:', response.data);
      return [];
    }
  } catch (error) {
    console.error('Error fetching attendance data:', error);
    // Return empty array instead of throwing to prevent crashes
    if (error.response) {
      throw new Error(`Failed to fetch data: ${error.response.status} ${error.response.statusText}`);
    } else if (error.request) {
      throw new Error('No response from server. Please check your Google Apps Script URL.');
    } else {
      throw new Error(`Error: ${error.message}`);
    }
  }
};

/**
 * Save comment to Google Sheets
 * This function works with Google Apps Script web app endpoint
 * The Google Apps Script should expose a doPost() function to handle comments
 */
export const saveComment = async (employeeId, comment) => {
  // Check if URL is configured
  if (!GOOGLE_APPS_SCRIPT_URL || GOOGLE_APPS_SCRIPT_URL === 'YOUR_APPS_SCRIPT_URL') {
    console.warn('Google Apps Script URL not configured. Comment will be saved to localStorage only.');
    // Return success so the UI doesn't break, but comment is saved to localStorage
    return { success: true, savedLocally: true };
  }

  try {
    const response = await axios.post(GOOGLE_APPS_SCRIPT_URL, {
      action: 'saveComment',
      employeeId: employeeId,
      comment: comment,
      timestamp: new Date().toISOString()
    });
    return response.data || { success: true };
  } catch (error) {
    console.error('Error saving comment:', error);
    // Don't throw - let the app save to localStorage as fallback
    return { success: false, error: error.message };
  }
};

/**
 * Alternative: Fetch from Google Sheets API directly (requires API key)
 * For public sheets, you can use this approach
 */
export const fetchFromPublicSheet = async (sheetId, range = 'AttendanceLog!A:F') => {
  try {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}?key=YOUR_API_KEY`;
    const response = await axios.get(url);
    
    // Convert rows to objects
    const [headers, ...rows] = response.data.values;
    return rows.map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index] || '';
      });
      return obj;
    });
  } catch (error) {
    console.error('Error fetching from public sheet:', error);
    throw error;
  }
};

