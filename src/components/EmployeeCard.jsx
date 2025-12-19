import { useState, useEffect } from 'react';
import './EmployeeCard.css';

const EmployeeCard = ({ employee, comment, onSaveComment }) => {
  const [commentText, setCommentText] = useState(comment || '');
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setCommentText(comment || '');
  }, [comment]);

  const handleSaveComment = async () => {
    if (isSaving) return;
    
    setIsSaving(true);
    try {
      await onSaveComment(employee.employeeId, commentText);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to save comment:', error);
      alert('Failed to save comment. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const getAttendanceStatus = () => {
    const rate = parseFloat(employee.attendanceRate);
    if (rate >= 95) return { label: 'Excellent', color: '#4caf50' };
    if (rate >= 85) return { label: 'Good', color: '#8bc34a' };
    if (rate >= 75) return { label: 'Fair', color: '#ff9800' };
    return { label: 'Needs Attention', color: '#f44336' };
  };

  const status = getAttendanceStatus();

  return (
    <div className="employee-card">
      <div className="card-header">
        <h3>Employee #{employee.employeeId}</h3>
        <span className="attendance-status" style={{ backgroundColor: status.color }}>
          {status.label}
        </span>
      </div>

      <div className="card-body">
        <div className="metrics-grid">
          <div className="metric">
            <div className="metric-label">Total Absences</div>
            <div className="metric-value">{employee.totalAbsences}</div>
          </div>
          
          <div className="metric">
            <div className="metric-label">Attendance Rate</div>
            <div className="metric-value">{employee.attendanceRate}%</div>
          </div>
          
          <div className="metric">
            <div className="metric-label">Total Weeks</div>
            <div className="metric-value">{employee.totalWeeks}</div>
          </div>
          
          <div className="metric">
            <div className="metric-label">Avg Weekly Distinct</div>
            <div className="metric-value">{employee.avgWeeklyDistinct}</div>
          </div>
          
          <div className="metric">
            <div className="metric-label">Months Active</div>
            <div className="metric-value">{employee.monthsCount}</div>
          </div>
          
          <div className="metric">
            <div className="metric-label">Latest Badge</div>
            <div className="metric-value">
              Week {employee.latestBadgeWeek}, Month {employee.latestBadgeMonth}
            </div>
          </div>
        </div>

        <div className="comment-section">
          <div className="comment-header">
            <h4>Comments</h4>
            {!isEditing && (
              <button 
                className="edit-comment-btn"
                onClick={() => setIsEditing(true)}
              >
                {commentText ? 'Edit' : 'Add Comment'}
              </button>
            )}
          </div>
          
          {isEditing ? (
            <div className="comment-editor">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Enter your comment here..."
                rows="3"
              />
              <div className="comment-actions">
                <button 
                  className="save-btn"
                  onClick={handleSaveComment}
                  disabled={isSaving}
                >
                  {isSaving ? 'Saving...' : 'Save'}
                </button>
                <button 
                  className="cancel-btn"
                  onClick={() => {
                    setIsEditing(false);
                    setCommentText(comment || '');
                  }}
                  disabled={isSaving}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="comment-display">
              {commentText || <span className="no-comment">No comments yet</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeCard;

