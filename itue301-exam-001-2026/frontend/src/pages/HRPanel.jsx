import React, { useState, useEffect } from 'react';
import API from '../services/api';

const HRPanel = () => {
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null); // stores request ID being updated

  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // Fetch all requests
  const fetchAllRequests = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await API.get('/leaves');
      setRequests(response.data);
      setFilteredRequests(response.data);
    } catch (err) {
      console.error('HR fetch error:', err);
      setError(err.response?.data?.message || 'Access Denied. HR credentials required.');
    } finally {
      // Mock slight loader delay for aesthetic transition
      setTimeout(() => {
        setLoading(false);
      }, 500);
    }
  };

  useEffect(() => {
    fetchAllRequests();
  }, []);

  // Filter in-place
  useEffect(() => {
    let result = requests;

    if (statusFilter !== 'All') {
      result = result.filter(r => r.status.toLowerCase() === statusFilter.toLowerCase());
    }

    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      result = result.filter(r => 
        r.employeeId?.name?.toLowerCase().includes(term) ||
        r.employeeId?.department?.toLowerCase().includes(term) ||
        r.leaveTypeId?.name?.toLowerCase().includes(term)
      );
    }

    setFilteredRequests(result);
  }, [statusFilter, searchTerm, requests]);

  // Show status success toast
  const triggerToast = (msg, type = 'success') => {
    setToast({ show: true, message: msg, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 2500);
  };

  // Handle status update (Approve/Reject)
  const handleStatusUpdate = async (id, newStatus) => {
    setActionLoading(id);
    try {
      const response = await API.patch(`/leaves/${id}/status`, { status: newStatus });
      if (response.data.success) {
        triggerToast(`Request has been successfully ${newStatus}!`, 'success');
        
        // Update local state list
        setRequests(prevRequests => 
          prevRequests.map(r => {
            if (r._id === id) {
              const updatedRequest = { ...r, status: newStatus };
              // Reflect leave balance adjustment in local state view
              if (r.employeeId) {
                const balanceAdjustment = r.days;
                if (newStatus === 'rejected') {
                  updatedRequest.employeeId.leaveBalance += balanceAdjustment;
                } else if (newStatus === 'approved' && r.status === 'rejected') {
                  updatedRequest.employeeId.leaveBalance -= balanceAdjustment;
                }
              }
              return updatedRequest;
            }
            return r;
          })
        );
      }
    } catch (err) {
      console.error('Update status error:', err.response?.data || err.message);
      triggerToast(err.response?.data?.message || 'Failed to update leave status.', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved': return 'badge-approved';
      case 'rejected': return 'badge-rejected';
      case 'cancelled': return 'badge-cancelled';
      default: return 'badge-pending';
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Aggregated dashboard figures for HR
  const totalPending = requests.filter(r => r.status === 'pending').length;
  const totalApproved = requests.filter(r => r.status === 'approved').length;
  const totalRejected = requests.filter(r => r.status === 'rejected').length;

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

      {/* Header */}
      <div style={styles.header}>
        <div>
          <span style={styles.metaLabel}>Management Console</span>
          <h1 style={styles.pageTitle}>Manager Dashboard</h1>
        </div>
        <button onClick={fetchAllRequests} className="btn btn-secondary" style={styles.refreshBtn}>
          🔄 Refresh Table
        </button>
      </div>

      {/* HR Stats cards */}
      <div className="stats-grid" style={styles.statsRow}>
        <div className="stat-card">
          <div>
            <div style={styles.statLabel}>Total Requests</div>
            <div style={styles.statVal}>{requests.length}</div>
          </div>
          <div style={{ ...styles.statIcon, backgroundColor: '#eff6ff', color: '#2563eb' }}>📁</div>
        </div>

        <div className="stat-card">
          <div>
            <div style={styles.statLabel}>Pending Approval</div>
            <div style={styles.statVal} style={{ color: 'var(--warning)', fontWeight: '700', fontSize: '1.5rem' }}>{totalPending}</div>
          </div>
          <div style={{ ...styles.statIcon, backgroundColor: 'var(--warning-light)', color: 'var(--warning)' }}>🕒</div>
        </div>

        <div className="stat-card">
          <div>
            <div style={styles.statLabel}>Approved Requests</div>
            <div style={styles.statVal} style={{ color: 'var(--success)', fontWeight: '700', fontSize: '1.5rem' }}>{totalApproved}</div>
          </div>
          <div style={{ ...styles.statIcon, backgroundColor: 'var(--success-light)', color: 'var(--success)' }}>✅</div>
        </div>

        <div className="stat-card">
          <div>
            <div style={styles.statLabel}>Rejected Requests</div>
            <div style={styles.statVal} style={{ color: 'var(--danger)', fontWeight: '700', fontSize: '1.5rem' }}>{totalRejected}</div>
          </div>
          <div style={{ ...styles.statIcon, backgroundColor: 'var(--danger-light)', color: 'var(--danger)' }}>❌</div>
        </div>
      </div>

      {/* Filters Card */}
      <div className="card" style={styles.filterCard}>
        <div style={styles.filterGrid}>
          <div style={{ flex: 2, minWidth: '220px' }}>
            <label className="form-label" htmlFor="hr-search">Search employee name, department, or type</label>
            <input
              id="hr-search"
              type="text"
              placeholder="Search e.g. John Doe, Engineering..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input"
            />
          </div>
          <div style={{ flex: 1, minWidth: '150px' }}>
            <label className="form-label" htmlFor="hr-status-filter">Status Filter</label>
            <select
              id="hr-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="form-input"
            >
              <option value="All">All Requests</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Database Status View */}
      {loading ? (
        <div style={styles.centerBox}>
          <div className="spinner"></div>
          <p style={{ color: 'var(--text-muted)' }}>Loading leave requests table...</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger" style={styles.errorBox}>
          <h4>Error Loading HR Panel</h4>
          <p>{error}</p>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="card" style={styles.emptyBox}>
          <span style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>📁</span>
          <h4>No Requests Found</h4>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            No records matched your search and filter criteria.
          </p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Employee Name</th>
                <th>Leave Type</th>
                <th>Days</th>
                <th>Date Range</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map((req) => {
                const empName = req.employeeId?.name || 'Unknown';
                const empEmail = req.employeeId?.email || 'N/A';
                const empDept = req.employeeId?.department || 'N/A';
                const empDesig = req.employeeId?.designation || 'N/A';
                const empBalance = req.employeeId?.leaveBalance ?? 'N/A';
                const leaveName = req.leaveTypeId?.name || 'Leave';

                return (
                  <tr key={req._id}>
                    <td>
                      <div style={styles.empInfo}>
                        <span style={styles.empName}>{empName}</span>
                        <span style={styles.empSub}>{empDesig} • {empDept}</span>
                      </div>
                    </td>
                    <td>
                      <span style={styles.typeBadge}>{leaveName}</span>
                    </td>
                    <td>
                      <div style={styles.daysCol}>
                        <span style={styles.daysVal}>{req.days}</span>
                        <span style={styles.balanceVal}>Bal: {empBalance}</span>
                      </div>
                    </td>
                    <td>
                      <div style={styles.dateCol}>
                        <span>{formatDate(req.fromDate)}</span>
                        <span style={{ color: '#cbd5e1' }}>to</span>
                        <span>{formatDate(req.toDate)}</span>
                      </div>
                    </td>
                    <td style={{ maxWidth: '200px' }}>
                      <span style={styles.reasonText} title={req.reason}>
                        {req.reason || <span style={{ color: '#94a3b8', fontStyle: 'normal' }}>—</span>}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadge(req.status)}`}>
                        {req.status}
                      </span>
                    </td>
                    <td>
                      {req.status === 'pending' ? (
                        <div style={styles.actions}>
                          <button
                            onClick={() => handleStatusUpdate(req._id, 'approved')}
                            className="btn btn-primary"
                            style={styles.approveBtn}
                            disabled={actionLoading === req._id}
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(req._id, 'rejected')}
                            className="btn btn-danger"
                            style={styles.rejectBtn}
                            disabled={actionLoading === req._id}
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span style={styles.actionProcessed}>
                          Done
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <style>{`
        .spinner {
          border: 3px solid rgba(0, 0, 0, 0.05);
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border-left-color: var(--primary);
          animation: spin 1s linear infinite;
          margin: 0 auto 0.75rem auto;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  metaLabel: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  pageTitle: {
    fontSize: '1.75rem',
    fontWeight: '700',
    letterSpacing: '-0.02em',
    color: 'var(--text-main)',
    marginTop: '0.125rem',
  },
  refreshBtn: {
    width: 'auto',
    fontSize: '0.8rem',
    padding: '0.5rem 1rem',
  },
  statsRow: {
    marginBottom: '2.5rem',
  },
  statLabel: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '0.25rem',
  },
  statVal: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: 'var(--text-main)',
  },
  statIcon: {
    width: '38px',
    height: '38px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.1rem',
  },
  filterCard: {
    padding: '1.25rem 1.5rem',
    marginBottom: '1.5rem',
    backgroundColor: '#ffffff',
  },
  filterGrid: {
    display: 'flex',
    gap: '1.5rem',
    flexWrap: 'wrap',
  },
  centerBox: {
    textAlign: 'center',
    padding: '4rem 2rem',
  },
  errorBox: {
    padding: '2rem',
    textAlign: 'center',
  },
  emptyBox: {
    textAlign: 'center',
    padding: '3rem 2rem',
  },
  empInfo: {
    display: 'flex',
    flexDirection: 'column',
    lineHeight: '1.3',
  },
  empName: {
    fontWeight: '600',
    color: 'var(--text-main)',
  },
  empSub: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
  typeBadge: {
    fontSize: '0.8rem',
    fontWeight: '600',
    color: 'var(--text-main)',
  },
  daysCol: {
    display: 'flex',
    flexDirection: 'column',
    lineHeight: '1.2',
  },
  daysVal: {
    fontWeight: '700',
    color: 'var(--text-main)',
  },
  balanceVal: {
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
  },
  dateCol: {
    display: 'flex',
    flexDirection: 'column',
    fontSize: '0.8rem',
    fontWeight: '500',
    color: 'var(--text-main)',
    lineHeight: '1.3',
  },
  reasonText: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    fontStyle: 'italic',
    display: '-webkit-box',
    WebkitLineBreak: 'auto',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
  },
  actions: {
    display: 'flex',
    gap: '0.5rem',
  },
  approveBtn: {
    padding: '0.4rem 0.75rem',
    fontSize: '0.8rem',
    width: 'auto',
    backgroundColor: 'var(--success)',
    color: '#ffffff',
  },
  rejectBtn: {
    padding: '0.4rem 0.75rem',
    fontSize: '0.8rem',
    width: 'auto',
    backgroundColor: 'var(--danger)',
    color: '#ffffff',
  },
  actionProcessed: {
    fontSize: '0.8rem',
    color: '#94a3b8',
    fontWeight: '500',
  }
};

export default HRPanel;
