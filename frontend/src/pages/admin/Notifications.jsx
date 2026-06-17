// admin/Notifications.jsx — Admin can send emails to customers

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminNotifications() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({ user_id: '', subject: '', message: '' });
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/login'); return; }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [notifRes, loyaltyRes] = await Promise.all([
        axios.get('http://localhost:5000/api/notifications/all', { headers }),
        axios.get('http://localhost:5000/api/loyalty/all', { headers })
      ]);
      setNotifications(notifRes.data);
      setCustomers(loyaltyRes.data);
    } catch {}
  };

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSend = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    try {
      await axios.post(
        'http://localhost:5000/api/notifications/email',
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMsg('Email sent successfully!');
      setForm({ user_id: '', subject: '', message: '' });
      fetchData();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error sending email');
    } finally {
      setLoading(false);
    }
  };

  const typeColor = (type) => {
    if (type === 'booking_confirmed') return '#4ade80';
    if (type === 'booking_cancelled') return '#f87171';
    if (type === 'food_ready') return '#60a5fa';
    if (type === 'order_placed') return '#a78bfa';
    if (type === 'admin_message') return '#C9A84C';
    return 'var(--text-muted)';
  };

  return (
    <div className='page-container'>
      <h1 style={styles.title}>🔔 <span className='gold-text'>Notifications</span></h1>

      {/* ── Send Email Form ── */}
      <div className='card' style={{ marginBottom: '32px' }}>
        <h2 style={styles.sectionTitle}>Send Email to Customer</h2>
        {msg && <p style={styles.msg}>{msg}</p>}

        <form onSubmit={handleSend} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Select Customer</label>
            <select name='user_id' value={form.user_id} onChange={handleChange} required>
              <option value=''>Choose a customer...</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.email}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Subject</label>
            <input
              name='subject'
              value={form.subject}
              onChange={handleChange}
              placeholder='e.g. Your booking is confirmed'
              required
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Message</label>
            <textarea
              name='message'
              value={form.message}
              onChange={handleChange}
              placeholder='Write your message here...'
              rows={4}
              required
            />
          </div>

          <button
            className='btn-gold'
            type='submit'
            disabled={loading}
            style={{ width: '100%', padding: '12px' }}
          >
            {loading ? 'Sending...' : '📧 Send Email'}
          </button>
        </form>
      </div>

      {/* ── All Notifications ── */}
      <h2 style={styles.sectionTitle}>All Notifications</h2>
      <div className='card' style={{ padding: 0, overflow: 'hidden' }}>
        {notifications.length === 0 ? (
          <p style={styles.center}>No notifications yet.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                <th style={styles.th}>Customer</th>
                <th style={styles.th}>Type</th>
                <th style={styles.th}>Message</th>
                <th style={styles.th}>Read</th>
                <th style={styles.th}>Date</th>
              </tr>
            </thead>
            <tbody>
              {notifications.map(n => (
                <tr key={n.id} style={styles.tr}>
                  <td style={styles.td}>
                    <strong style={{ color: 'var(--text-primary)' }}>{n.customer_name}</strong>
                    <br />
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {n.customer_email}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <span style={{
                      color: typeColor(n.type),
                      fontSize: '0.8rem',
                      fontWeight: '600'
                    }}>
                      {n.type.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td style={{ ...styles.td, maxWidth: '260px' }}>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                      {n.message}
                    </p>
                  </td>
                  <td style={styles.td}>
                    <span style={{ color: n.is_read ? '#4ade80' : '#f87171', fontSize: '0.85rem' }}>
                      {n.is_read ? '✅ Read' : '🔴 Unread'}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {new Date(n.created_at).toLocaleDateString()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const styles = {
  title: { fontSize: '2rem', fontWeight: '700', marginBottom: '28px' },
  sectionTitle: { fontSize: '1.1rem', fontWeight: '700', marginBottom: '16px' },
  msg: { color: 'var(--gold)', marginBottom: '16px' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { color: 'var(--text-muted)', fontSize: '0.9rem' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' },
  th: { padding: '14px 16px', textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '600' },
  tr: { borderBottom: '1px solid var(--border)' },
  td: { padding: '14px 16px', color: 'var(--text-muted)', fontSize: '0.9rem' },
  center: { textAlign: 'center', padding: '40px', color: 'var(--text-muted)' },
};