import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { role } = useContext(AuthContext);

  const activeStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem 1rem',
    borderRadius: '6px',
    color: '#ffffff',
    backgroundColor: '#1e293b',
    textDecoration: 'none',
    fontWeight: '500',
    fontSize: '0.9rem',
    transition: 'all 0.2s ease',
  });

  const inactiveStyle = () => ({
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem 1rem',
    borderRadius: '6px',
    color: '#94a3b8',
    textDecoration: 'none',
    fontWeight: '500',
    fontSize: '0.9rem',
    transition: 'all 0.2s ease',
  });

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div style={styles.overlay} onClick={toggleSidebar} />
      )}

      {/* Sidebar Drawer */}
      <aside style={{ ...styles.sidebar, ...(isOpen ? styles.sidebarOpen : {}) }}>
        <div style={styles.navMenu}>
          {role === 'employee' && (
            <NavLink 
              to="/apply" 
              style={activeStyle}
              className={({ isActive }) => isActive ? '' : 'sidebar-hover'}
              onClick={() => { if(window.innerWidth <= 768) toggleSidebar(); }}
            >
              {/* Paper Airplane/Send Icon */}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
              Apply Leave
            </NavLink>
          )}

          <NavLink 
            to="/my-leaves" 
            style={activeStyle}
            className={({ isActive }) => isActive ? '' : 'sidebar-hover'}
            onClick={() => { if(window.innerWidth <= 768) toggleSidebar(); }}
          >
            {/* Calendar Icon */}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            My Leaves
          </NavLink>

          {role === 'hr' && (
            <NavLink 
              to="/hr" 
              style={activeStyle}
              className={({ isActive }) => isActive ? '' : 'sidebar-hover'}
              onClick={() => { if(window.innerWidth <= 768) toggleSidebar(); }}
            >
              {/* Shield/Users Icon */}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              HR Panel
            </NavLink>
          )}
        </div>

        <div style={styles.footer}>
          <span style={styles.footerText}>TechSolutions Pvt Ltd</span>
          <span style={styles.version}>v1.0.0</span>
        </div>

        <style>{`
          .sidebar-hover:hover {
            color: #ffffff !important;
            background-color: rgba(255, 255, 255, 0.05);
          }
        `}</style>
      </aside>
    </>
  );
};

const styles = {
  sidebar: {
    width: 'var(--sidebar-width)',
    backgroundColor: 'var(--bg-sidebar)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    padding: '1.5rem 1rem',
    borderRight: '1px solid #1e293b',
    position: 'fixed',
    top: 'var(--nav-height)',
    bottom: 0,
    left: 0,
    zIndex: 90,
    transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  },
  sidebarOpen: {
    transform: 'translateX(0) !important',
  },
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    backdropFilter: 'blur(4px)',
    zIndex: 85,
  },
  navMenu: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  footer: {
    display: 'flex',
    flexDirection: 'column',
    borderTop: '1px solid #1e293b',
    paddingTop: '1rem',
    gap: '0.25rem',
  },
  footerText: {
    fontSize: '0.75rem',
    fontWeight: '500',
    color: '#64748b',
  },
  version: {
    fontSize: '0.65rem',
    color: '#475569',
  },
  // Responsive stylesheet overrides
  '@media (max-width: 768px)': {
    sidebar: {
      transform: 'translateX(-100%)',
      top: 0,
      zIndex: 999,
    }
  }
};

// Add standard inline media handler for style object
const checkMobile = () => {
  if (typeof window !== 'undefined') {
    const isMobile = window.innerWidth <= 768;
    if (isMobile) {
      styles.sidebar.transform = 'translateX(-100%)';
      styles.sidebar.top = 0;
      styles.sidebar.height = '100vh';
      styles.sidebar.zIndex = 999;
    } else {
      styles.sidebar.transform = 'none';
      styles.sidebar.top = 'var(--nav-height)';
      styles.sidebar.height = 'auto';
      styles.sidebar.zIndex = 90;
    }
  }
};
checkMobile();
if (typeof window !== 'undefined') {
  window.addEventListener('resize', checkMobile);
}

export default Sidebar;
