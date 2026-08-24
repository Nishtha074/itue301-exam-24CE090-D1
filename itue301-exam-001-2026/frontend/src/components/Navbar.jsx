import React, { useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = ({ toggleSidebar }) => {
  const { employee, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  if (!employee) return null;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Resolve current active page title
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/apply': return 'Apply Leave';
      case '/my-leaves': return 'My Dashboard';
      case '/hr': return 'HR Management';
      default: return 'HRMS Portal';
    }
  };

  // Get initial letters for Avatar
  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  };

  return (
    <header style={styles.header}>
      <div style={styles.left}>
        {/* Hamburger Menu Toggle (Mobile only) */}
        <button onClick={toggleSidebar} style={styles.hamburgerBtn} aria-label="Toggle Navigation">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>

        {/* Company Branding */}
        <div style={styles.brand} onClick={() => navigate('/my-leaves')}>
          <div style={styles.logo}>TS</div>
          <span style={styles.brandText}>TechSolutions</span>
        </div>

        <div style={styles.divider} />
        <span style={styles.pageTitle}>{getPageTitle()}</span>
      </div>

      <div style={styles.right}>
        {/* User Profile Info */}
        <div style={styles.profile}>
          <div style={styles.avatar}>{getInitials(employee.name)}</div>
          <div style={styles.userInfo}>
            <span style={styles.userName}>{employee.name}</span>
            <span style={styles.userRole}>{employee.designation}</span>
          </div>
        </div>

        {/* Logout Button */}
        <button onClick={handleLogout} className="btn btn-secondary" style={styles.logoutBtn}>
          {/* Sign Out SVG Icon */}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
          Logout
        </button>
      </div>
    </header>
  );
};

const styles = {
  header: {
    height: 'var(--nav-height)',
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'var(--bg-card)',
    borderBottom: '1px solid var(--border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 1.5rem',
    zIndex: 100,
    boxShadow: 'var(--shadow-sm)',
  },
  left: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  hamburgerBtn: {
    display: 'none',
    background: 'none',
    border: 'none',
    color: 'var(--text-main)',
    cursor: 'pointer',
    padding: '0.25rem',
    borderRadius: '4px',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.625rem',
    cursor: 'pointer',
  },
  logo: {
    width: '32px',
    height: '32px',
    borderRadius: '6px',
    backgroundColor: 'var(--primary)',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
    fontSize: '0.9rem',
    letterSpacing: '0.05em',
  },
  brandText: {
    fontSize: '1rem',
    fontWeight: '700',
    color: 'var(--text-main)',
    letterSpacing: '-0.02em',
  },
  divider: {
    width: '1px',
    height: '18px',
    backgroundColor: 'var(--border)',
  },
  pageTitle: {
    fontSize: '0.875rem',
    fontWeight: '500',
    color: 'var(--text-muted)',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem',
  },
  profile: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  avatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: '#dbeafe',
    color: 'var(--primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '600',
    fontSize: '0.875rem',
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
    lineHeight: '1.2',
  },
  userName: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: 'var(--text-main)',
  },
  userRole: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
  logoutBtn: {
    padding: '0.5rem 0.875rem',
    fontSize: '0.8rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.375rem',
  },
};

// Add responsive mobile overrides inline
const checkMobileLayout = () => {
  if (typeof window !== 'undefined') {
    const isMobile = window.innerWidth <= 768;
    if (isMobile) {
      styles.hamburgerBtn.display = 'block';
      styles.divider.display = 'none';
      styles.pageTitle.display = 'none';
      styles.userInfo.display = 'none';
    } else {
      styles.hamburgerBtn.display = 'none';
      styles.divider.display = 'block';
      styles.pageTitle.display = 'block';
      styles.userInfo.display = 'flex';
    }
  }
};
checkMobileLayout();
if (typeof window !== 'undefined') {
  window.addEventListener('resize', checkMobileLayout);
}

export default Navbar;
