import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import LeaveRequestCard from '../components/LeaveRequestCard';

const MyLeavesPage = () => {
  const [leaves, setLeaves] = useState([]);
  const [filteredLeaves, setFilteredLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const { employee } = useContext(AuthContext);
  const navigate = useNavigate();

  // Fetch Leaves
  const fetchLeaves = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await API.get('/leaves/my');
      setLeaves(response.data);
      setFilteredLeaves(response.data);
    } catch (err) {
      console.error('Error fetching my leaves:', err);
      setError('Failed to load your leave history.');
    } finally {
      // Mock slight delay to let skeletons shimmer beautifully
      setTimeout(() => {
        setLoading(false);
      }, 600);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  // Filter already-fetched data
  useEffect(() => {
    if (statusFilter === 'All') {
      setFilteredLeaves(leaves);
    } else {
      const filtered = leaves.filter(
        (leave) => leave.status.toLowerCase() === statusFilter.toLowerCase()
      );
      setFilteredLeaves(filtered);
    }
  }, [statusFilter, leaves]);

  // Aggregate stats
  const totalRequests = leaves.length;
  const pendingRequests = leaves.filter((l) => l.status === 'pending').length;
  const approvedRequests = leaves.filter((l) => l.status === 'approved').length;
  const rejectedRequests = leaves.filter((l) => l.status === 'rejected').length;

  // Placeholder Skeleton Card Component
  const SkeletonCard = () => (
    <div className="skeleton-card" style={styles.skeletonCard}>
      <div style={styles.skeletonHeader}>
        <div className="skeleton" style={{ width: '100px', height: '20px' }} />
        <div className="skeleton" style={{ width: '80px', height: '22px', borderRadius: '12px' }} />
      </div>
      <div style={styles.skeletonBody}>
        <div className="skeleton" style={{ width: '180px', height: '14px', marginBottom: '8px' }} />
        <div className="skeleton" style={{ width: '140px', height: '12px' }} />
      </div>
    </div>
  );

  return (
    <div className="fade-in">
      
      {/* Header and Welcome Info */}
      <div style={styles.header}>
        <div>
          <span style={styles.welcomeText}>Welcome, {employee?.name}</span>
          <h1 style={styles.pageTitle}>My Leave Requests</h1>
        </div>
        {employee?.role === 'employee' && (
          <Link to="/apply" className="btn btn-primary" style={styles.applyBtn}>
            {/* Plus Icon */}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Apply Leave
          </Link>
        )}
      </div>

      {/* 4 Dashboard Stats Cards */}
      <div className="stats-grid" style={styles.statsRow}>
        <div className="stat-card">
          <div>
            <div style={styles.statLabel}>Total Requests</div>
            <div style={styles.statVal}>{totalRequests}</div>
          </div>
          <div style={{ ...styles.statIcon, backgroundColor: '#eff6ff', color: '#2563eb' }}>📁</div>
        </div>

        <div className="stat-card">
          <div>
            <div style={styles.statLabel}>Pending Approval</div>
            <div style={styles.statVal} style={{ color: 'var(--warning)', fontWeight: '700', fontSize: '1.5rem' }}>{pendingRequests}</div>
          </div>
          <div style={{ ...styles.statIcon, backgroundColor: 'var(--warning-light)', color: 'var(--warning)' }}>🕒</div>
        </div>

        <div className="stat-card">
          <div>
            <div style={styles.statLabel}>Approved Leaves</div>
            <div style={styles.statVal} style={{ color: 'var(--success)', fontWeight: '700', fontSize: '1.5rem' }}>{approvedRequests}</div>
          </div>
          <div style={{ ...styles.statIcon, backgroundColor: 'var(--success-light)', color: 'var(--success)' }}>✅</div>
        </div>

        <div className="stat-card">
          <div>
            <div style={styles.statLabel}>Rejected Requests</div>
            <div style={styles.statVal} style={{ color: 'var(--danger)', fontWeight: '700', fontSize: '1.5rem' }}>{rejectedRequests}</div>
          </div>
          <div style={{ ...styles.statIcon, backgroundColor: 'var(--danger-light)', color: 'var(--danger)' }}>❌</div>
        </div>
      </div>

      {/* Filter Options */}
      <div style={styles.filterSection}>
        <h3 style={styles.sectionHeader}>Leave Applications Log</h3>
        
        <div style={styles.filterWrapper}>
          <label htmlFor="leaves-filter" style={styles.filterLabel}>Status Filter:</label>
          <select
            id="leaves-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="form-input"
            style={styles.filterSelect}
          >
            <option value="All">All Requests</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Loading Skeletons */}
      {loading && (
        <div style={styles.gridContainer}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="alert alert-danger" style={styles.centerPanel}>
          <p style={{ marginBottom: '1rem' }}>{error}</p>
          <button onClick={fetchLeaves} className="btn btn-secondary">
            Retry Load
          </button>
        </div>
      )}

      {/* Empty States */}
      {!loading && !error && filteredLeaves.length === 0 && (
        <div className="card" style={styles.emptyCard}>
          {/* Custom CSS Illustration/Icon */}
          <div style={styles.emptyIllustration}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
          </div>
          <h4 style={styles.emptyTitle}>No leave requests found</h4>
          <p style={styles.emptySub}>
            {statusFilter === 'All'
              ? "You haven't submitted any leave requests yet. Get started by filing one."
              : `No requests with status '${statusFilter}' are registered.`}
          </p>
          {statusFilter === 'All' && employee?.role === 'employee' && (
            <button 
              onClick={() => navigate('/apply')} 
              className="btn btn-primary" 
              style={{ marginTop: '1.25rem' }}
            >
              Apply for Your First Leave
            </button>
          )}
        </div>
      )}

      {/* Render Leaves List */}
      {!loading && !error && filteredLeaves.length > 0 && (
        <div style={styles.gridContainer}>
          {filteredLeaves.map((leave) => (
            <LeaveRequestCard
              key={leave._id}
              fromDate={leave.fromDate}
              toDate={leave.toDate}
              days={leave.days}
              leaveType={leave.leaveTypeId}
              reason={leave.reason}
              status={leave.status}
            />
          ))}
        </div>
      )}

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
  welcomeText: {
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
  applyBtn: {
    width: 'auto',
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
  filterSection: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid var(--border)',
    paddingBottom: '0.875rem',
    marginBottom: '1.5rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  sectionHeader: {
    fontSize: '1.1rem',
    fontWeight: '600',
    color: 'var(--text-main)',
  },
  filterWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  filterLabel: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    fontWeight: '500',
  },
  filterSelect: {
    width: '160px',
    padding: '0.5rem 0.75rem',
    fontSize: '0.85rem',
  },
  gridContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: '1.5rem',
    paddingBottom: '3rem',
  },
  centerPanel: {
    textAlign: 'center',
    padding: '3rem',
  },
  skeletonCard: {
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    backgroundColor: '#ffffff',
  },
  skeletonHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skeletonBody: {
    marginTop: '0.5rem',
  },
  emptyCard: {
    textAlign: 'center',
    padding: '4rem 2rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIllustration: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    backgroundColor: 'var(--bg-main)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '1.25rem',
  },
  emptyTitle: {
    fontSize: '1.1rem',
    fontWeight: '600',
    color: 'var(--text-main)',
  },
  emptySub: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    maxWidth: '340px',
    marginTop: '0.25rem',
  }
};

export default MyLeavesPage;
