import { useState, useEffect } from 'react';
import './App.css';
import EmployeeCard from './components/EmployeeCard';
import FilterPanel from './components/FilterPanel';
import AttendanceChart from './components/AttendanceChart';
import DataUpload from './components/DataUpload';
import { fetchAttendanceData, saveComment } from './services/googleSheetsService';
import { aggregateEmployeeData, filterEmployees } from './utils/dataAggregation';

function App() {
  const [attendanceData, setAttendanceData] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [filters, setFilters] = useState({});
  const [comments, setComments] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dataSource, setDataSource] = useState('googleSheets'); // 'googleSheets' or 'uploaded'

  // Load attendance data on component mount
  useEffect(() => {
    loadAttendanceData();
    loadComments();
  }, []);

  // Update filtered employees when filters or employees change
  useEffect(() => {
    const filtered = filterEmployees(employees, filters);
    setFilteredEmployees(filtered);
  }, [employees, filters]);

  const loadAttendanceData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch data from Google Sheets
      const data = await fetchAttendanceData();
      
      // Ensure we have an array
      let rawData = [];
      if (Array.isArray(data)) {
        rawData = data;
      } else if (data && typeof data === 'object') {
        rawData = data.data || data.values || data.records || [];
      }
      
      // Validate data structure
      if (!Array.isArray(rawData)) {
        throw new Error('Invalid data format received from Google Sheets');
      }
      
      setAttendanceData(rawData);
      setDataSource('googleSheets');
      
      // Aggregate data by employee
      const aggregated = aggregateEmployeeData(rawData);
      setEmployees(Array.isArray(aggregated) ? aggregated : []);
      
    } catch (err) {
      console.error('Error loading attendance data:', err);
      setError(err.message || 'Failed to load attendance data. Please check your Google Sheets configuration.');
      // Set empty arrays to prevent undefined errors
      setAttendanceData([]);
      setEmployees([]);
      setDataSource('uploaded'); // Switch to upload mode on error
    } finally {
      setLoading(false);
    }
  };

  const handleDataUpload = (data) => {
    setAttendanceData(data);
    setDataSource('uploaded');
    setError(null);
    
    // Aggregate data by employee
    const aggregated = aggregateEmployeeData(data);
    setEmployees(Array.isArray(aggregated) ? aggregated : []);
  };

  const loadComments = () => {
    // Load comments from localStorage as backup
    // In production, these should come from Google Sheets
    const savedComments = localStorage.getItem('employeeComments');
    if (savedComments) {
      try {
        setComments(JSON.parse(savedComments));
      } catch (e) {
        console.error('Error loading comments:', e);
      }
    }
  };

  const handleSaveComment = async (employeeId, comment) => {
    try {
      // Save to Google Sheets
      await saveComment(employeeId, comment);
      
      // Also save to localStorage as backup
      const updatedComments = { ...comments, [employeeId]: comment };
      setComments(updatedComments);
      localStorage.setItem('employeeComments', JSON.stringify(updatedComments));
      
    } catch (err) {
      // If Google Sheets save fails, still save to localStorage
      const updatedComments = { ...comments, [employeeId]: comment };
      setComments(updatedComments);
      localStorage.setItem('employeeComments', JSON.stringify(updatedComments));
      
      console.warn('Failed to save to Google Sheets, saved to localStorage instead:', err);
    }
  };

  const employeeIds = employees.map(emp => emp.employeeId).sort((a, b) => a - b);

  if (loading) {
    return (
      <div className="App">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading attendance data from Google Sheets...</p>
        </div>
      </div>
    );
  }

  if (error && dataSource === 'googleSheets') {
    return (
      <div className="App">
        <div className="error-container">
          <h2>Google Sheets Not Configured</h2>
          <p>{error}</p>
          <p className="error-hint">
            You can either:
            <br />
            1. Set up Google Sheets (see <code>GOOGLE_SHEETS_SETUP.md</code>)
            <br />
            2. Upload an Excel or CSV file to test the dashboard
          </p>
          <DataUpload onDataLoaded={handleDataUpload} />
          <button onClick={loadAttendanceData} className="retry-btn" style={{ marginTop: '20px' }}>
            Retry Google Sheets
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <header className="app-header">
        <h1>Employee Attendance Dashboard</h1>
        <p className="subtitle">Review and manage employee attendance data</p>
      </header>

      <div className="dashboard-container">
        <div className="sidebar">
          <div className="upload-section">
            <DataUpload onDataLoaded={handleDataUpload} compact={true} />
          </div>
          <FilterPanel
            filters={filters}
            onFilterChange={setFilters}
            employeeIds={employeeIds}
          />
        </div>

        <div className="main-content">
          <div className="stats-bar">
            <div className="stat">
              <div className="stat-label">Total Employees</div>
              <div className="stat-value">{filteredEmployees.length}</div>
            </div>
            <div className="stat">
              <div className="stat-label">Total Records</div>
              <div className="stat-value">{attendanceData.length}</div>
            </div>
            <div className="stat">
              <div className="stat-label">Avg Attendance Rate</div>
              <div className="stat-value">
                {filteredEmployees.length > 0
                  ? (filteredEmployees.reduce((sum, emp) => sum + parseFloat(emp.attendanceRate), 0) / filteredEmployees.length).toFixed(1)
                  : 0}%
              </div>
            </div>
          </div>

          <AttendanceChart employees={filteredEmployees} />

          <div className="employees-grid">
            <h2>Employee Cards</h2>
            {filteredEmployees.length === 0 ? (
              <div className="no-results">
                <p>No employees match the current filters.</p>
                <button onClick={() => setFilters({})} className="clear-filters-link">
                  Clear Filters
                </button>
              </div>
            ) : (
              filteredEmployees.map(employee => (
                <EmployeeCard
                  key={employee.employeeId}
                  employee={employee}
                  comment={comments[employee.employeeId] || ''}
                  onSaveComment={handleSaveComment}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
