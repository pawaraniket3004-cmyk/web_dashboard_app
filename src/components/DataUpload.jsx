import { useState } from 'react';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import './DataUpload.css';

const DataUpload = ({ onDataLoaded, compact = false }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const normalizeColumnName = (name) => {
    if (!name) return '';
    // Remove extra spaces and convert to lowercase for comparison
    return name.toString().trim().toLowerCase();
  };

  const findColumn = (headers, possibleNames) => {
    for (const name of possibleNames) {
      const found = headers.find(h => 
        normalizeColumnName(h) === normalizeColumnName(name)
      );
      if (found) return found;
    }
    return null;
  };

  const processExcelData = (data) => {
    if (!data || data.length === 0) {
      throw new Error('No data found in the file');
    }

    // Get headers from first row
    const headers = Object.keys(data[0]);
    
    // Find column mappings (handle different column name variations)
    const employeeIdCol = findColumn(headers, ['employee_id', 'employee id', 'employeeid']);
    const weeklyDistinctCol = findColumn(headers, ['weekly_distinct_i', 'weekly_distinct_', 'weekly distinct i', 'weeklydistinct']);
    const absencesCol = findColumn(headers, ['absences', 'absence']);
    const badgeWeekCol = findColumn(headers, ['badge_week_nur', 'badge_week_n', 'badge week', 'badgeweek']);
    const badgeMonthCol = findColumn(headers, ['badge_month_nf', 'badge_month_n', 'badge month', 'badgemonth']);
    const badgeYearCol = findColumn(headers, ['badge_year', 'badge year', 'badgeyear', 'year']);

    if (!employeeIdCol) {
      throw new Error('Could not find employee_id column. Please check your file format.');
    }

    // Process rows
    const processedData = data
      .map(row => {
        const employeeId = row[employeeIdCol];
        // Skip rows without employee_id
        if (!employeeId || employeeId === '' || employeeId === null || employeeId === undefined) {
          return null;
        }

        return {
          employee_id: String(employeeId).trim(),
          weekly_distinct_i: row[weeklyDistinctCol] || row[weeklyDistinctCol] || '',
          absences: row[absencesCol] || row[absencesCol] || 0,
          badge_week_nur: row[badgeWeekCol] || row[badgeWeekCol] || '',
          badge_month_nf: row[badgeMonthCol] || row[badgeMonthCol] || '',
          badge_year: row[badgeYearCol] || row[badgeYearCol] || ''
        };
      })
      .filter(row => row !== null); // Remove null rows

    if (processedData.length === 0) {
      throw new Error('No valid data rows found. Please check your file format.');
    }

    return processedData;
  };

  const handleExcelUpload = (file) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        
        // Get the first sheet (or look for AttendanceLog sheet)
        let sheetName = workbook.SheetNames[0];
        if (workbook.SheetNames.includes('AttendanceLog')) {
          sheetName = 'AttendanceLog';
        }
        
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        const processedData = processExcelData(jsonData);
        onDataLoaded(processedData);
        setSuccess(true);
        setIsUploading(false);
        setError(null);
      } catch (err) {
        setError('Error processing Excel file: ' + err.message);
        setIsUploading(false);
        setSuccess(false);
      }
    };
    
    reader.onerror = () => {
      setError('Failed to read the file. Please try again.');
      setIsUploading(false);
      setSuccess(false);
    };
    
    reader.readAsArrayBuffer(file);
  };

  const handleCSVUpload = (file) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          setError('Error parsing CSV: ' + results.errors[0].message);
          setIsUploading(false);
          return;
        }
        
        try {
          const processedData = processExcelData(results.data);
          onDataLoaded(processedData);
          setSuccess(true);
          setIsUploading(false);
          setError(null);
        } catch (err) {
          setError('Error processing CSV: ' + err.message);
          setIsUploading(false);
          setSuccess(false);
        }
      },
      error: (error) => {
        setError('Failed to parse CSV: ' + error.message);
        setIsUploading(false);
        setSuccess(false);
      }
    });
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);
    setSuccess(false);

    // Check file type
    const fileName = file.name.toLowerCase();
    const isExcel = fileName.endsWith('.xlsx') || fileName.endsWith('.xls');
    const isCSV = fileName.endsWith('.csv') || file.type === 'text/csv';

    if (isExcel) {
      handleExcelUpload(file);
    } else if (isCSV) {
      handleCSVUpload(file);
    } else {
      setError('Please upload an Excel file (.xlsx, .xls) or CSV file (.csv)');
      setIsUploading(false);
    }

    // Reset input so same file can be uploaded again
    event.target.value = '';
  };

  if (compact) {
    return (
      <div className="data-upload compact">
        <h4>Upload Data</h4>
        <input
          type="file"
          id="file-upload-compact"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileUpload}
          disabled={isUploading}
          style={{ display: 'none' }}
        />
        <label htmlFor="file-upload-compact" className="upload-button compact">
          {isUploading ? 'Processing...' : 'Upload Excel/CSV'}
        </label>
        {error && (
          <div className="upload-error compact">
            {error}
          </div>
        )}
        {success && !error && (
          <div className="upload-success compact">
            ✓ Loaded
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="data-upload">
      <h3>Upload Attendance Data</h3>
      <p className="upload-instructions">
        Upload your Excel file (.xlsx, .xls) or CSV file directly to load the attendance data.
        <br />
        <strong>Supported formats:</strong> Excel (.xlsx, .xls) or CSV (.csv)
      </p>
      
      <div className="upload-area">
        <input
          type="file"
          id="file-upload"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileUpload}
          disabled={isUploading}
          style={{ display: 'none' }}
        />
        <label htmlFor="file-upload" className="upload-button">
          {isUploading ? 'Processing...' : 'Choose Excel or CSV File'}
        </label>
      </div>

      {error && (
        <div className="upload-error">
          <strong>Error:</strong> {error}
        </div>
      )}

      {success && !error && (
        <div className="upload-success">
          <strong>Success!</strong> Data loaded successfully. The dashboard should now display your attendance data.
        </div>
      )}

      <div className="setup-link">
        <p>
          <strong>Note:</strong> For production use, set up Google Sheets integration by following the instructions in{' '}
          <code>GOOGLE_SHEETS_SETUP.md</code>
        </p>
      </div>
    </div>
  );
};

export default DataUpload;

