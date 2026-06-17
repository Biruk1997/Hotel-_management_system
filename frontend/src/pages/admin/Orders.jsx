// admin/Orders.jsx — Admin can view all orders and mark them as done

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminOrders() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/login'); return; }
    fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(res.data);
    } catch {}
    finally { setLoading(false); }
  };

  const handleDone = async (id) => {
    try {
      await axios.patch(
        `http://localhost:5000/api/orders/${id}/done`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMsg(`Order #${id} marked as done!`);
      fetchOrders();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error');
    }
  };

  return (
    <div className='page-container'>
      <h1 style={styles.title}>🛒 <span className='gold-text'>Manage Orders</span></h1>

      {msg && <p style={styles.msg}>{msg}</p>}

      <div className='card' style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <p style={styles.center}>Loading...</p>
        ) : orders.length === 0 ? (
          <p style={styles.center}>No orders yet.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                <th style={styles.th}>#</th>
                <th style={styles.th}>Customer</th>
                <th style={styles.th}>Type</th>
                <th style={styles.th}>Items</th>
                <th style={styles.th}>Total</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => {
                // Parse items if returned as string
                const items = typeof order.items === 'string'
                  ? JSON.parse(order.items)
                  : order.items;

                return (
                  <tr key={order.id} style={styles.tr}>
                    <td style={styles.td}>{order.id}</td>
                    <td style={styles.td}>
                      <strong style={{ color: 'var(--text-primary)' }}>{order.customer_name}</strong>
                      <br />
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {order.customer_email}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <span style={{
                        background: order.order_type === 'room_service'
                          ? 'rgba(96,165,250,0.1)' : 'rgba(52,211,153,0.1)',
                        color: order.order_type === 'room_service' ? '#60a5fa' : '#34d399',
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: '0.8rem',
                        fontWeight: '600'
                      }}>
                        {order.order_type === 'room_service' ? '🛏️ Room Service' : '🍽️ Dine In'}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {items?.map((item, i) => (
                        <div key={i} style={{ fontSize: '0.85rem' }}>
                          {item.name} × {item.quantity}
                        </div>
                      ))}
                    </td>
                    <td style={styles.td}>
                      <span className='gold-text'>{order.total_price} ETB</span>
                    </td>
                    <td style={styles.td}>
                      <span style={{
                        color: order.status === 'done' ? '#4ade80' : '#facc15',
                        fontWeight: '600',
                        fontSize: '0.85rem',
                        textTransform: 'capitalize'
                      }}>
                        {order.status === 'done' ? '✅ Done' : '⏳ Preparing'}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {order.status === 'preparing' && (
                        <button
                          className='btn-gold'
                          onClick={() => handleDone(order.id)}
                          style={{ padding: '6px 14px', fontSize: '0.85rem' }}
                        >
                          Mark Done
                        </button>
                      )}
                      {order.status === 'done' && (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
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
