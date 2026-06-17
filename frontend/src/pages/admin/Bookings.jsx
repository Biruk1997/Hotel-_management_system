// admin/Bookings.jsx — Admin can view and confirm all bookings

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminBookings() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/login'); return; }
    fetchBookings();
  }, [user]);

  const fetchBookings = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/bookings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(res.data);
    } catch {}
    finally { setLoading(false); }
  };

  const handleConfirm = async (id) => {
    try {
      await axios.patch(
        `http://localhost:5000/api/bookings/${id}/confirm`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMsg(`Booking #${id} confirmed!`);
      fetchBookings();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error');
    }
  };

  const statusColor = (status) => {
    if (status === 'confirmed') return '#4ade80';
    if (status === 'cancelled') return '#f87171';
    return '#facc15';
  };

  return (
    <div className='page-container'>
      <h1 style={styles.title}>📅 <span className='gold-text'>Manage Bookings</span></h1>

      {msg && <p style={styles.msg}>{msg}</p>}

      <div className='card' style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <p style={styles.center}>Loading...</p>
        ) : bookings.length === 0 ? (
          <p style={styles.center}>No bookings yet.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                <th style={styles.th}>#</th>
                <th style={styles.th}>Customer</th>
                <th style={styles.th}>Room</th>
                <th style={styles.th}>Check In</th>
                <th style={styles.th}>Check Out</th>
                <th style={styles.th}>Total</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b.id} style={styles.tr}>
                  <td style={styles.td}>{b.id}</td>
                  <td style={styles.td}>
                    <strong style={{ color: 'var(--text-primary)' }}>{b.customer_name}</strong>
                    <br />
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{b.customer_email}</span>
                  </td>
                  <td style={styles.td}>
                    {b.room_name}
                    <br />
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>#{b.room_number}</span>
                  </td>
                  <td style={styles.td}>{b.check_in_date?.split('T')[0]}</td>
                  <td style={styles.td}>{b.check_out_date?.split('T')[0]}</td>
                  <td style={styles.td}>
                    <span className='gold-text'>{b.total_price} ETB</span>
                  </td>
                  <td style={styles.td}>
                    <span style={{
                      color: statusColor(b.status),
                      fontWeight: '600',
                      fontSize: '0.85rem',
                      textTransform: 'capitalize'
                    }}>
                      {b.status}
                    </span>
                  </td>
                  <td style={styles.td}>
                    {b.status === 'pending' && (
                      <button
                        className='btn-gold'
                        onClick={() => handleConfirm(b.id)}
                        style={{ padding: '6px 14px', fontSize: '0.85rem' }}
                      >
                        Confirm
                      </button>
                    )}
                    {b.status !== 'pending' && (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>—</span>
                    )}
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
  msg: { color: 'var(--gold)', marginBottom: '16px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' },
  th: { padding: '14px 16px', textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '600' },
  tr: { borderBottom: '1px solid var(--border)' },
  td: { padding: '14px 16px', color: 'var(--text-muted)', fontSize: '0.9rem' },
  center: { textAlign: 'center', padding: '40px', color: 'var(--text-muted)' },
};