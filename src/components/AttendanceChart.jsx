import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './AttendanceChart.css';

const AttendanceChart = ({ employees }) => {
  // Ensure employees is an array
  if (!employees || !Array.isArray(employees) || employees.length === 0) {
    return (
      <div className="attendance-chart">
        <h3>Employee Attendance Overview</h3>
        <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
          No data available for chart
        </div>
      </div>
    );
  }

  // Prepare data for the chart
  const chartData = employees.map(emp => ({
    name: `Employee ${emp.employeeId}`,
    absences: emp.totalAbsences || 0,
    attendanceRate: parseFloat(emp.attendanceRate) || 0,
    weeks: emp.totalWeeks || 0
  }));

  return (
    <div className="attendance-chart">
      <h3>Employee Attendance Overview</h3>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="name" 
            angle={-45}
            textAnchor="end"
            height={100}
          />
          <YAxis yAxisId="left" />
          <YAxis yAxisId="right" orientation="right" />
          <Tooltip />
          <Legend />
          <Bar 
            yAxisId="left"
            dataKey="absences" 
            fill="#f44336" 
            name="Total Absences"
          />
          <Bar 
            yAxisId="right"
            dataKey="attendanceRate" 
            fill="#4caf50" 
            name="Attendance Rate %"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AttendanceChart;

