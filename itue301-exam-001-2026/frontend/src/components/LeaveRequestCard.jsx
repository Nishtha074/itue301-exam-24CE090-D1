import React from 'react';

const LeaveRequestCard = ({ fromDate, toDate, days, leaveType, reason, status }) => {
  // Helper to format date cleanly
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Safe resolve type name
  const leaveName = leaveType?.name || leaveType || 'Leave';

  // Get status badge class
  const getBadgeClass = (statusVal) => {
    switch (statusVal?.toLowerCase()) {
      case 'approved': return 'badge-approved';
      case 'rejected': return 'badge-rejected';
      case 'cancelled': return 'badge-cancelled';
      default: return 'badge-pending';
    }
  };

  // Dynamically resolve SVG Icon based on type
  const getLeaveIcon = (typeName) => {
    switch (typeName?.toLowerCase()) {
      case 'sick':
        // Cross/Medical symbol
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2v20M2 12h20"></path>
          </svg>
        );
      case 'earned':
        // Briefcase/Stars symbol
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
          </svg>
        );
      case 'compoff':
        // Clock/Compensation symbol
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
          </svg>
        );
      default:
        // Casual - Calendar/Heart symbol
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        );
    }
  };

  // Get color coding for the icon backgrounds
  const getIconBgColor = (typeName) => {
    switch (typeName?.toLowerCase()) {
      case 'sick': return { bg: '#fee2e2', color: '#ef4444' };
      case 'earned': return { bg: '#e0f2fe', color: '#0284c7' };
      case 'compoff': return { bg: '#faf5ff', color: '#9333ea' };
      default: return { bg: '#fef3c7', color: '#d97706' }; // Casual
    }
  };

  const iconStyle = getIconBgColor(leaveName);

  return (
    <div className="card card-hover fade-in" style={styles.card}>
      <div style={styles.leftSection}>
        {/* Leave Type Icon with color-coded circular background */}
        <div style={{ ...styles.iconContainer, backgroundColor: iconStyle.bg, color: iconStyle.color }}>
          {getLeaveIcon(leaveName)}
        </div>
      </div>

      <div style={styles.centerSection}>
        <div style={styles.metaRow}>
          <h4 style={styles.leaveTitle}>{leaveName} Leave</h4>
          <span style={styles.durationText}>{days} {days === 1 ? 'day' : 'days'}</span>
        </div>
        
        <div style={styles.dateRow}>
          <span style={styles.dateVal}>{formatDate(fromDate)}</span>
          <span style={styles.arrow}>→</span>
          <span style={styles.dateVal}>{formatDate(toDate)}</span>
        </div>

        {reason && (
          <p style={styles.reasonText} title={reason}>
            "{reason}"
          </p>
        )}
      </div>

      <div style={styles.rightSection}>
        <span className={`badge ${getBadgeClass(status)}`}>
          {status}
        </span>
      </div>
    </div>
  );
};

const styles = {
  card: {
    display: 'flex',
    gap: '1.25rem',
    padding: '1.25rem',
    alignItems: 'flex-start',
    backgroundColor: '#ffffff',
  },
  leftSection: {
    flexShrink: 0,
  },
  iconContainer: {
    width: '42px',
    height: '42px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerSection: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.375rem',
    minWidth: 0, // Enforces ellipsis text wrap behaviors
  },
  metaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  leaveTitle: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: 'var(--text-main)',
  },
  durationText: {
    fontSize: '0.75rem',
    fontWeight: '500',
    color: 'var(--text-muted)',
    backgroundColor: 'var(--bg-main)',
    padding: '0.15rem 0.5rem',
    borderRadius: '4px',
    border: '1px solid var(--border)',
  },
  dateRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.8rem',
    fontWeight: '500',
    color: 'var(--text-muted)',
  },
  arrow: {
    color: '#cbd5e1',
  },
  dateVal: {
    color: 'var(--text-main)',
  },
  reasonText: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    fontStyle: 'italic',
    marginTop: '0.25rem',
    display: 'block',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    borderLeft: '2px solid var(--border)',
    paddingLeft: '0.5rem',
  },
  rightSection: {
    flexShrink: 0,
    alignSelf: 'center',
  }
};

export default LeaveRequestCard;
