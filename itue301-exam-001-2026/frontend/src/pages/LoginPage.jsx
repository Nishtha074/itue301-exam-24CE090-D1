import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  const { login, token } = useContext(AuthContext);
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (token) {
      navigate('/my-leaves');
    }
  }, [token, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Please enter your email address');
      return;
    }

    setSubmitting(true);
    const result = await login(email);
    setSubmitting(false);

    if (result.success) {
      navigate('/my-leaves');
    } else {
      setError(result.message);
    }
  };

  return (
    <div style={styles.loginContainer}>
      <div style={styles.loginWrapper}>
        
        {/* Left Column: Visual Illustration (Desktop only) */}
        <div style={styles.promoColumn}>
          <div style={styles.promoContent}>
            <div style={styles.promoLogo}>TS</div>
            <h2 style={styles.promoTitle}>TechSolutions Pvt Ltd</h2>
            <p style={styles.promoText}>
              Streamline your professional leave planning, balances, and team workflows in one unified dashboard.
            </p>
            
            {/* Visual Graphic Element */}
            <div style={styles.graphicBox}>
              <div style={styles.graphicCircle1} />
              <div style={styles.graphicCircle2} />
              <div style={styles.graphicCard}>
                <div style={styles.graphicLine1} />
                <div style={styles.graphicLine2} />
                <div style={styles.graphicBadge}>Approved</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Authentication Card */}
        <div style={styles.formColumn}>
          <div className="card fade-in" style={styles.loginCard}>
            
            {/* Company Branding for Mobile */}
            <div style={styles.mobileLogoHeader}>
              <div style={styles.mobileLogo}>TS</div>
              <span style={styles.mobileBrandText}>TechSolutions</span>
            </div>

            <div style={styles.header}>
              <h1 style={styles.title}>Welcome Back</h1>
              <p style={styles.subtitle}>Sign in to access your corporate leave dashboard</p>
            </div>

            {error && (
              <div className="alert alert-danger" style={{ marginBottom: '1.25rem' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={styles.form}>
              <div className="form-group">
                <label className="form-label" htmlFor="email-login">
                  Corporate Email
                </label>
                <input
                  id="email-login"
                  type="email"
                  placeholder="e.g. employee@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-input"
                  required
                  disabled={submitting}
                  autoFocus
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
                style={styles.submitBtn}
              >
                {submitting ? 'Verifying Identity...' : 'Sign In'}
              </button>
            </form>

            <div style={styles.demoSection}>
              <span style={styles.demoTitle}>Quick Access Credentials (Click to Fill):</span>
              <div style={styles.demoButtons}>
                <button 
                  onClick={() => setEmail('employee@example.com')} 
                  type="button" 
                  style={styles.demoBtn}
                >
                  👤 Standard Employee
                </button>
                <button 
                  onClick={() => setEmail('hr@example.com')} 
                  type="button" 
                  style={styles.demoBtn}
                >
                  💼 HR Administrator
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

const styles = {
  loginContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: 'var(--bg-main)',
    padding: '1.5rem',
  },
  loginWrapper: {
    display: 'grid',
    gridTemplateColumns: '1.1fr 1fr',
    width: '100%',
    maxWidth: '960px',
    backgroundColor: 'var(--bg-card)',
    borderRadius: '16px',
    boxShadow: 'var(--shadow-lg)',
    overflow: 'hidden',
    border: '1px solid var(--border)',
    minHeight: '560px',
  },
  promoColumn: {
    background: 'linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)',
    color: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: '3rem',
    position: 'relative',
  },
  promoContent: {
    zIndex: 2,
  },
  promoLogo: {
    width: '40px',
    height: '40px',
    borderRadius: '8px',
    backgroundColor: 'var(--primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
    fontSize: '1.1rem',
    marginBottom: '1.5rem',
  },
  promoTitle: {
    fontSize: '2rem',
    color: '#ffffff',
    fontWeight: '700',
    marginBottom: '0.75rem',
    letterSpacing: '-0.02em',
  },
  promoText: {
    color: '#94a3b8',
    fontSize: '0.95rem',
    lineHeight: '1.6',
    marginBottom: '2.5rem',
  },
  graphicBox: {
    width: '260px',
    height: '160px',
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '12px',
    position: 'relative',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  graphicCircle1: {
    position: 'absolute',
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    background: 'rgba(37, 99, 235, 0.2)',
    top: '-20px',
    left: '-20px',
    filter: 'blur(10px)',
  },
  graphicCircle2: {
    position: 'absolute',
    width: '120px',
    height: '120px',
    borderRadius: '50%',
    background: 'rgba(34, 197, 94, 0.15)',
    bottom: '-40px',
    right: '-40px',
    filter: 'blur(15px)',
  },
  graphicCard: {
    width: '180px',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.12)',
    borderRadius: '8px',
    padding: '1rem',
    backdropFilter: 'blur(5px)',
  },
  graphicLine1: {
    height: '8px',
    width: '80px',
    background: '#475569',
    borderRadius: '4px',
    marginBottom: '6px',
  },
  graphicLine2: {
    height: '6px',
    width: '120px',
    background: '#334155',
    borderRadius: '3px',
    marginBottom: '1rem',
  },
  graphicBadge: {
    display: 'inline-block',
    fontSize: '0.7rem',
    fontWeight: '600',
    padding: '0.2rem 0.5rem',
    borderRadius: '9999px',
    background: 'rgba(34, 197, 94, 0.15)',
    color: '#22c55e',
    border: '1px solid rgba(34, 197, 94, 0.2)',
  },
  formColumn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2.5rem',
    backgroundColor: '#ffffff',
  },
  loginCard: {
    width: '100%',
    maxWidth: '380px',
    border: 'none',
    boxShadow: 'none',
    padding: 0,
  },
  mobileLogoHeader: {
    display: 'none',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '2rem',
  },
  mobileLogo: {
    width: '28px',
    height: '28px',
    borderRadius: '6px',
    backgroundColor: 'var(--primary)',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
    fontSize: '0.8rem',
  },
  mobileBrandText: {
    fontSize: '0.95rem',
    fontWeight: '700',
    color: 'var(--text-main)',
  },
  header: {
    marginBottom: '1.75rem',
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: 'var(--text-main)',
    marginBottom: '0.375rem',
    letterSpacing: '-0.02em',
  },
  subtitle: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    lineHeight: '1.4',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  submitBtn: {
    marginTop: '0.5rem',
    width: '100%',
    padding: '0.75rem',
    fontSize: '0.9rem',
  },
  demoSection: {
    marginTop: '2.25rem',
    borderTop: '1px solid var(--border)',
    paddingTop: '1.25rem',
  },
  demoTitle: {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: '600',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '0.75rem',
  },
  demoButtons: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  demoBtn: {
    background: 'var(--primary-light)',
    color: 'var(--primary)',
    border: '1px solid rgba(37, 99, 235, 0.1)',
    padding: '0.5rem 0.75rem',
    borderRadius: '6px',
    fontSize: '0.8rem',
    fontWeight: '500',
    textAlign: 'left',
    cursor: 'pointer',
    transition: 'var(--transition)',
  },
};

// Add media queries responsiveness directly via window resize
const checkLoginLayout = () => {
  if (typeof window !== 'undefined') {
    const isMobile = window.innerWidth <= 768;
    if (isMobile) {
      styles.loginWrapper.gridTemplateColumns = '1fr';
      styles.promoColumn.display = 'none';
      styles.mobileLogoHeader.display = 'flex';
      styles.formColumn.padding = '1.5rem';
    } else {
      styles.loginWrapper.gridTemplateColumns = '1.1fr 1fr';
      styles.promoColumn.display = 'flex';
      styles.mobileLogoHeader.display = 'none';
      styles.formColumn.padding = '2.5rem';
    }
  }
};
checkLoginLayout();
if (typeof window !== 'undefined') {
  window.addEventListener('resize', checkLoginLayout);
}

export default LoginPage;
