// Navbar.jsx — Top navigation bar
// Shows different links based on login status and role

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../context/LangContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t, lang, toggleLang } = useLang();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>

        {/* ── Logo ── */}
        <Link to='/' style={styles.logo}>
          🏨 <span style={{ color: 'var(--gold)' }}>Lal</span> Hotel
        </Link>

        {/* ── Desktop Links ── */}
        <div style={styles.links}>
          <Link to='/' style={styles.link}>{t.nav.home}</Link>
          <Link to='/rooms' style={styles.link}>{t.nav.rooms}</Link>
          <Link to='/menu' style={styles.link}>{t.nav.menu}</Link>
          <Link to='/gallery' style={styles.link}>{t.nav.gallery}</Link>

          {/* Cart icon — only show if logged in as customer */}
          {user && user.role === 'customer' && (
            <Link to='/menu' style={styles.link}>
              🛒 {cartCount > 0 && (
                <span style={styles.badge}>{cartCount}</span>
              )}
            </Link>
          )}

          {/* Customer links */}
          {user && user.role === 'customer' && (
            <>
              <Link to='/my-bookings' style={styles.link}>{t.nav.myBookings}</Link>
              <Link to='/my-orders' style={styles.link}>{t.nav.myOrders}</Link>
              <Link to='/loyalty' style={styles.link}>{t.nav.loyalty}</Link>
              <Link to='/notifications' style={styles.link}>{t.nav.notifications}</Link>
            </>
          )}

          {/* Admin link */}
          {user && user.role === 'admin' && (
            <Link to='/admin' style={{ ...styles.link, color: 'var(--gold)' }}>
              {t.nav.admin}
            </Link>
          )}

          {/* Auth buttons */}
          {!user ? (
            <>
              <Link to='/login' style={styles.link}>{t.nav.login}</Link>
              <Link to='/register'>
                <button className='btn-gold'>{t.nav.register}</button>
              </Link>
            </>
          ) : (
            <div style={styles.userInfo}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {user.name}
              </span>
              <button className='btn-outline' onClick={handleLogout}>
                {t.nav.logout}
              </button>
            </div>
          )}

          {/* Language toggle */}
          <button onClick={toggleLang} style={styles.langBtn}>
            {lang === 'en' ? '🇪🇹 አማ' : '🇬🇧 EN'}
          </button>
        </div>

        {/* ── Mobile hamburger ── */}
        <button
          style={styles.hamburger}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* ── Mobile Menu ── */}
      {menuOpen && (
        <div style={styles.mobileMenu}>
          <Link to='/' style={styles.mobileLink} onClick={() => setMenuOpen(false)}>{t.nav.home}</Link>
          <Link to='/rooms' style={styles.mobileLink} onClick={() => setMenuOpen(false)}>{t.nav.rooms}</Link>
          <Link to='/menu' style={styles.mobileLink} onClick={() => setMenuOpen(false)}>{t.nav.menu}</Link>
          <Link to='/gallery' style={styles.mobileLink} onClick={() => setMenuOpen(false)}>{t.nav.gallery}</Link>

          {user && user.role === 'customer' && (
            <>
              <Link to='/my-bookings' style={styles.mobileLink} onClick={() => setMenuOpen(false)}>{t.nav.myBookings}</Link>
              <Link to='/my-orders' style={styles.mobileLink} onClick={() => setMenuOpen(false)}>{t.nav.myOrders}</Link>
              <Link to='/loyalty' style={styles.mobileLink} onClick={() => setMenuOpen(false)}>{t.nav.loyalty}</Link>
              <Link to='/notifications' style={styles.mobileLink} onClick={() => setMenuOpen(false)}>{t.nav.notifications}</Link>
            </>
          )}

          {user && user.role === 'admin' && (
            <Link to='/admin' style={{ ...styles.mobileLink, color: 'var(--gold)' }} onClick={() => setMenuOpen(false)}>
              {t.nav.admin}
            </Link>
          )}

          {!user ? (
            <>
              <Link to='/login' style={styles.mobileLink} onClick={() => setMenuOpen(false)}>{t.nav.login}</Link>
              <Link to='/register' style={styles.mobileLink} onClick={() => setMenuOpen(false)}>{t.nav.register}</Link>
            </>
          ) : (
            <button style={styles.mobileLink} onClick={handleLogout}>
              {t.nav.logout}
            </button>
          )}

          <button onClick={toggleLang} style={styles.langBtn}>
            {lang === 'en' ? '🇪🇹 አማ' : '🇬🇧 EN'}
          </button>
        </div>
      )}
    </nav>
  );
}

const styles = {
  nav: {
    background: 'var(--bg-card)',
    borderBottom: '1px solid var(--gold-border)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 20px',
    height: '64px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    fontSize: '1.4rem',
    fontWeight: '700',
    color: 'var(--text-primary)',
    textDecoration: 'none',
  },
  links: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    flexWrap: 'wrap',
  },
  link: {
    color: 'var(--text-primary)',
    textDecoration: 'none',
    fontSize: '0.95rem',
    transition: 'color 0.2s',
    position: 'relative',
  },
  badge: {
    background: 'var(--gold)',
    color: '#0A0F1E',
    borderRadius: '50%',
    padding: '2px 6px',
    fontSize: '0.75rem',
    fontWeight: '700',
    marginLeft: '2px',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  langBtn: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    color: 'var(--text-primary)',
    padding: '6px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.85rem',
  },
  hamburger: {
    display: 'none',
    background: 'none',
    border: 'none',
    color: 'var(--gold)',
    fontSize: '1.5rem',
    cursor: 'pointer',
    '@media (max-width: 768px)': {
      display: 'block',
    }
  },
  mobileMenu: {
    display: 'flex',
    flexDirection: 'column',
    padding: '16px 20px',
    gap: '12px',
    borderTop: '1px solid var(--border)',
    background: 'var(--bg-card)',
  },
  mobileLink: {
    color: 'var(--text-primary)',
    textDecoration: 'none',
    fontSize: '1rem',
    padding: '8px 0',
    background: 'none',
    border: 'none',
    textAlign: 'left',
    cursor: 'pointer',
  },
};