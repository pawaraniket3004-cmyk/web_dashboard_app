import './FilterPanel.css';

const FilterPanel = ({ filters, onFilterChange, employeeIds }) => {
  return (
    <div className="filter-panel">
      <h3>Filters</h3>
      
      <div className="filter-group">
        <label htmlFor="employee-filter">Employee ID</label>
        <select
          id="employee-filter"
          value={filters.employeeId || ''}
          onChange={(e) => onFilterChange({ ...filters, employeeId: e.target.value || null })}
        >
          <option value="">All Employees</option>
          {employeeIds.map(id => (
            <option key={id} value={id}>Employee #{id}</option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="min-absences">Min Absences</label>
        <input
          id="min-absences"
          type="number"
          min="0"
          value={filters.minAbsences || ''}
          onChange={(e) => onFilterChange({ 
            ...filters, 
            minAbsences: e.target.value ? parseInt(e.target.value) : undefined 
          })}
        />
      </div>

      <div className="filter-group">
        <label htmlFor="max-absences">Max Absences</label>
        <input
          id="max-absences"
          type="number"
          min="0"
          value={filters.maxAbsences || ''}
          onChange={(e) => onFilterChange({ 
            ...filters, 
            maxAbsences: e.target.value ? parseInt(e.target.value) : undefined 
          })}
        />
      </div>

      <div className="filter-group">
        <label htmlFor="month-filter">Month</label>
        <select
          id="month-filter"
          value={filters.month || ''}
          onChange={(e) => onFilterChange({ 
            ...filters, 
            month: e.target.value || null 
          })}
        >
          <option value="">All Months</option>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(month => (
            <option key={month} value={month}>Month {month}</option>
          ))}
        </select>
      </div>

      <button 
        className="clear-filters-btn"
        onClick={() => onFilterChange({})}
      >
        Clear All Filters
      </button>
    </div>
  );
};

export default FilterPanel;

