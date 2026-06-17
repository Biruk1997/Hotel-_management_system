// admin/Dashboard.jsx — Admin panel home with stats and quick links

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminDashboard() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    rooms: 0, bookings: 0, orders: 0, customers: 0
  });

  // Redirect if not admin
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchStats();
  }, [user]);

  const fetchStats = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [rooms, bookings, orders] = await Promise.all([
        axios.get('http://localhost:5000/api/rooms'),
        axios.get('http://localhost:5000/api/bookings', { headers }),
        axios.get('http://localhost:5000/api/orders', { headers }),
      ]);
      setStats({
        rooms: rooms.data.length,
        bookings: bookings.data.length,
        orders: orders.data.length,
      });
    } catch {}
  };

  const links = [
    { label: 'Manage Rooms', icon: '🏨', path: '/admin/rooms', color: '#C9A84C' },
    { label: 'Manage Bookings', icon: '📅', path: '/admin/bookings', color: '#60a5fa' },
    { label: 'Manage Menu', icon: '🍽️', path: '/admin/menu', color: '#34d399' },
    { label: 'Manage Orders', icon: '🛒', path: '/admin/orders', color: '#f472b6' },
    { label: 'Gallery', icon: '🖼️', path: '/admin/gallery', color: '#a78bfa' },
    { label: 'Notifications', icon: '🔔', path: '/admin/notifications', color: '#fb923c' },
  ];

  return (
    <div className='page-container'>
      <h1 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '8px' }}>
        🏨 <span className='gold-text'>Admin Dashboard</span>
      </h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '40px' }}>
        Welcome back, {user?.name}
      </p>

      {/* ── Stats ── */}
      <div style={styles.statsGrid}>
        {[
          { label: 'Total Rooms', value: stats.rooms, icon: '🏨' },
          { label: 'Total Bookings', value: stats.bookings, icon: '📅' },
          { label: 'Total Orders', value: stats.orders, icon: '🛒' },
        ].map(stat => (
          <div className='card' key={stat.label} style={styles.statCard}>
            <div style={styles.statIcon}>{stat.icon}</div>
            <div>
              <p style={styles.statValue}>{stat.value}</p>
              <p style={styles.statLabel}>{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Quick Links ── */}
      <h2 style={{ fontSize: '1.3rem', fontWeight: '700', margin: '40px 0 20px' }}>
        Quick Access
      </h2>
      <div style={styles.linksGrid}>
        {links.map(link => (
          <Link to={link.path} key={link.path} style={{ textDecoration: 'none' }}>
            <div className='card' style={styles.linkCard}>
              <span style={{ fontSize: '2rem' }}>{link.icon}</span>
              <span style={{ ...styles.linkLabel, color: link.color }}>
                {link.label}
              </span>
              <span style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>→</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

const styles = {
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '12px',
  },
  statCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  statIcon: {
    fontSize: '2.5rem',
  },
  statValue: {
    fontSize: '2rem',
    fontWeight: '700',
    color: 'var(--gold)',
  },
  statLabel: {
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
  },
  linksGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '16px',
  },
  linkCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    cursor: 'pointer',
    transition: 'border-color 0.2s',
  },
  linkLabel: {
    flex: 1,
    fontWeight: '600',
    fontSize: '1rem',
  },
};