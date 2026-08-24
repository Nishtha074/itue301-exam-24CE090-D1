import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';

const ApplyLeavePage = () => {
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [leaveTypeId, setLeaveTypeId] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [days, setDays] = useState(0);
  const [reason, setReason] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const { employee } = useContext(AuthContext);
  const navigate = useNavigate();

  // Load Leave Types from Database
  useEffect(() => {
    const fetchLeaveTypes = async () => {
      try {
        const response = await API.get('/leave-types');
        setLeaveTypes(response.data);
        if (response.data.length > 0) {
          setLeaveTypeId(response.data[0]._id);
        }
      } catch (err) {
        console.error('Failed to load leave types:', err);
        setError('Could not load leave categories.');
      }
    };
    fetchLeaveTypes();
  }, []);

  // Compute number of days automatically when dates change
  useEffect(() => {
    if (fromDate && toDate) {
      const start = new Date(fromDate);
      const end = new Date(toDate);
      
      start.setHours(0,0,0,0);
      end.setHours(0,0,0,0);

      if (end >= start) {
        const timeDiff = end.getTime() - start.getTime();
        const calculatedDays = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1; // Inclusive
        setDays(calculatedDays);
        setError('');
      } else {
        setDays(0);
        setError('To Date must be on or after From Date.');
      }
    } else {
      setDays(0);
    }
  }, [fromDate, toDate]);

  // Launch a transient success toast
  const triggerToast = (msg, type = 'success') => {
    setToast({ show: true, message: msg, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!leaveTypeId) {
      setError('Please select a leave type');
      return;
    }
    if (!fromDate || !toDate) {
      setError('Please select both starting and ending dates');
      return;
    }
    if (days <= 0) {
      setError('Invalid date range selected');
      return;
    }
    if (days > employee.leaveBalance) {
      setError(`Insufficient leave balance. You are requesting ${days} days, but only have ${employee.leaveBalance} remaining.`);
      return;
    }

    setSubmitting(true);
    try {
      const response = await API.post('/leaves', {
        leaveTypeId,
        fromDate,
        toDate,
        days,
        reason
      });

      if (response.data.success) {
        // Update local session storage profile
        const updatedEmployee = { ...employee };
        updatedEmployee.leaveBalance -= days;
        localStorage.setItem('employee', JSON.stringify(updatedEmployee));
        
        triggerToast('Your leave request has been submitted successfully!', 'success');
        
        // Redirect to My Leaves page
        setTimeout(() => {
          navigate('/my-leaves');
        }, 1800);
      }
    } catch (err) {
      console.error('Submit error:', err.response?.data || err.message);
      setError(err.response?.data?.message || 'Failed to submit leave request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fade-in">
      
      {/* Toast Notification Container */}
      {toast.show && (
        <div className="toast-container">
          <div className={`toast toast-${toast.type}`}>
            <span style={{ marginRight: '8px' }}>
              {toast.type === 'success' ? '✅' : '❌'}
            </span>
            {toast.message}
          </div>
        </div>
      )}

      {/* Page Header */}
      <div style={styles.header}>
        <h1>Apply for Leave</h1>
        <p>Submit your leave request for manager approval</p>
      </div>

      <div style={styles.contentGrid}>
        
        {/* Left Column: Form Details */}
        <div style={styles.formCol}>
          <div className="card" style={styles.formCard}>
            <h3 style={{ marginBottom: '1.25rem' }}>Leave Details Form</h3>

            {error && (
              <div className="alert alert-danger" style={{ marginBottom: '1.25rem' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              
              <div className="form-group">
                <label className="form-label" htmlFor="leave-type">
                  Leave Type
                </label>
                <select
                  id="leave-type"
                  value={leaveTypeId}
                  onChange={(e) => setLeaveTypeId(e.target.value)}
                  className="form-input"
                  required
                >
                  {leaveTypes.map((type) => (
                    <option key={type._id} value={type._id}>
                      {type.name} (Max {type.maxDaysPerYear} Days/Year)
                    </option>
                  ))}
                </select>
              </div>

              <div style={styles.dateGrid}>
                <div className="form-group">
                  <label className="form-label" htmlFor="from-date">
                    From Date
                  </label>
                  <input
                    id="from-date"
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="to-date">
                    To Date
                  </label>
                  <input
                    id="to-date"
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>
              </div>

              {/* Dynamic summary indicator card */}
              {days > 0 && (
                <div style={styles.alertSummary}>
                  <div style={styles.alertIcon}>📅</div>
                  <div>
                    <span style={styles.alertText}>
                      You are requesting <strong>{days}</strong> leave {days === 1 ? 'day' : 'days'}.
                    </span>
                  </div>
                </div>
              )}

              <div className="form-group" style={{ marginTop: '0.75rem' }}>
                <label className="form-label" htmlFor="reason">
                  Reason for Leave
                </label>
                <textarea
                  id="reason"
                  rows="4"
                  placeholder="State the reason for your leave request (maximum 500 characters)..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="form-input"
                  style={{ resize: 'vertical' }}
                  maxLength={500}
                  required
                />
              </div>

              <div style={styles.formActions}>
                <button
                  type="button"
                  onClick={() => navigate('/my-leaves')}
                  className="btn btn-secondary"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting || days <= 0}
                  style={styles.submitBtn}
                >
                  {submitting ? 'Applying...' : 'Apply Leave'}
                </button>
              </div>

            </form>
          </div>
        </div>

        {/* Right Column: Employee Parameter Cards */}
        <div style={styles.infoCol}>
          <div className="card" style={styles.infoCard}>
            <h3 style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
              Employee Information
            </h3>
            
            <div style={styles.infoField}>
              <span style={styles.infoLabel}>Name</span>
              <span style={styles.infoVal}>{employee?.name}</span>
            </div>

            <div style={styles.infoField}>
              <span style={styles.infoLabel}>Department</span>
              <span style={styles.infoVal}>{employee?.department}</span>
            </div>

            <div style={styles.infoField}>
              <span style={styles.infoLabel}>Designation</span>
              <span style={styles.infoVal}>{employee?.designation}</span>
            </div>

            <div style={{ ...styles.infoField, borderBottom: 'none', paddingBottom: 0 }}>
              <span style={styles.infoLabel}>Available Balance</span>
              <span style={styles.balanceVal}>{employee?.leaveBalance} Days</span>
            </div>
          </div>

          <div className="card" style={styles.policyCard}>
            <h4>Leave Policy Guidelines</h4>
            <ul style={styles.policyList}>
              <li>Leave applications must be submitted in advance.</li>
              <li>Manager review will trigger an email notification.</li>
              <li>Rejected or cancelled leaves will auto-refund your balance.</li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
};

const styles = {
  header: {
    marginBottom: '2rem',
  },
  contentGrid: {
    display: 'grid',
    gridTemplateColumns: '1.4fr 1fr',
    gap: '2rem',
    alignItems: 'start',
  },
  formCol: {
    display: 'flex',
    flexDirection: 'column',
  },
  formCard: {
    padding: '2rem',
  },
  dateGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
  },
  alertSummary: {
    background: 'var(--primary-light)',
    border: '1px solid rgba(37, 99, 235, 0.15)',
    borderRadius: 'var(--radius)',
    padding: '0.75rem 1rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '1rem',
  },
  alertIcon: {
    fontSize: '1.25rem',
  },
  alertText: {
    fontSize: '0.85rem',
    color: 'var(--text-main)',
  },
  formActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '1rem',
    marginTop: '1.5rem',
    borderTop: '1px solid var(--border)',
    paddingTop: '1.25rem',
  },
  submitBtn: {
    minWidth: '120px',
  },
  infoCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  infoCard: {
    padding: '1.75rem',
  },
  infoField: {
    display: 'flex',
    justifyContent: 'space-between',
    paddingBottom: '0.75rem',
    marginBottom: '0.75rem',
    borderBottom: '1px solid var(--bg-main)',
  },
  infoLabel: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    fontWeight: '500',
  },
  infoVal: {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: 'var(--text-main)',
  },
  balanceVal: {
    fontSize: '1rem',
    fontWeight: '700',
    color: 'var(--primary)',
  },
  policyCard: {
    background: '#faf5ff',
    borderColor: '#f3e8ff',
    padding: '1.25rem 1.5rem',
  },
  policyList: {
    paddingLeft: '1.25rem',
    marginTop: '0.5rem',
    fontSize: '0.8rem',
    color: '#6b21a8',
    lineHeight: '1.6',
  },
  // Window resize overrides
  '@media (max-width: 768px)': {
    contentGrid: {
      gridTemplateColumns: '1fr',
    }
  }
};

// Add resize responsive handlers
const checkApplyResponsive = () => {
  if (typeof window !== 'undefined') {
    const isMobile = window.innerWidth <= 768;
    if (isMobile) {
      styles.contentGrid.gridTemplateColumns = '1fr';
    } else {
      styles.contentGrid.gridTemplateColumns = '1.4fr 1fr';
    }
  }
};
checkApplyResponsive();
if (typeof window !== 'undefined') {
  window.addEventListener('resize', checkApplyResponsive);
}

export default ApplyLeavePage;
