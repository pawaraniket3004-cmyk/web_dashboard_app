/**
 * Aggregate attendance data by employee
 * Calculates useful metrics for each employee
 */
export const aggregateEmployeeData = (attendanceData) => {
  // Ensure we have valid data
  if (!attendanceData || !Array.isArray(attendanceData) || attendanceData.length === 0) {
    return [];
  }

  // Group by employee_id
  const employeeMap = {};

  attendanceData.forEach(record => {
    const empId = record.employee_id || record.employeeId;
    
    if (!employeeMap[empId]) {
      employeeMap[empId] = {
        employeeId: empId,
        records: [],
        totalAbsences: 0,
        totalWeeks: 0,
        avgWeeklyDistinct: 0,
        months: new Set(),
        latestBadgeWeek: 0,
        latestBadgeMonth: 0,
        latestBadgeYear: 0
      };
    }

    const emp = employeeMap[empId];
    emp.records.push(record);
    emp.totalAbsences += parseInt(record.absences || 0);
    emp.months.add(record.badge_month_nf || record.badge_month_n || '');
    
    const badgeWeek = parseInt(record.badge_week_nur || record.badge_week_n || 0);
    const badgeMonth = parseInt(record.badge_month_nf || record.badge_month_n || 0);
    const badgeYear = parseInt(record.badge_year || 0);
    
    if (badgeWeek > emp.latestBadgeWeek) {
      emp.latestBadgeWeek = badgeWeek;
      emp.latestBadgeMonth = badgeMonth;
      emp.latestBadgeYear = badgeYear;
    }
  });

  // Calculate aggregates
  return Object.values(employeeMap).map(emp => {
    const weeklyDistinctSum = emp.records.reduce((sum, r) => 
      sum + parseFloat(r.weekly_distinct_i || r.weekly_distinct_ || 0), 0);
    
    emp.totalWeeks = emp.records.length;
    emp.avgWeeklyDistinct = emp.totalWeeks > 0 
      ? (weeklyDistinctSum / emp.totalWeeks).toFixed(2) 
      : 0;
    emp.monthsCount = emp.months.size;
    emp.attendanceRate = emp.totalWeeks > 0 
      ? (((emp.totalWeeks - emp.totalAbsences) / emp.totalWeeks) * 100).toFixed(1)
      : 0;

    return emp;
  });
};

/**
 * Filter employees based on criteria
 */
export const filterEmployees = (employees, filters) => {
  return employees.filter(emp => {
    if (filters.employeeId && emp.employeeId.toString() !== filters.employeeId.toString()) {
      return false;
    }
    
    if (filters.minAbsences !== undefined && emp.totalAbsences < filters.minAbsences) {
      return false;
    }
    
    if (filters.maxAbsences !== undefined && emp.totalAbsences > filters.maxAbsences) {
      return false;
    }
    
    if (filters.month && !emp.months.has(filters.month.toString())) {
      return false;
    }
    
    return true;
  });
};

