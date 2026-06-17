// Menu.jsx — Public menu page with cart and order placement

import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useLang } from '../context/LangContext.jsx';

export default function Menu() {
  const { t } = useLang();
  const { user, token } = useAuth();
  const { cart, addToCart, removeFromCart, clearCart, cartTotal, cartCount } = useCart();
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderType, setOrderType] = useState('dine_in');
  const [roomId, setRoomId] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    axios.get('http://localhost:5000/api/menu')
      .then(res => setMenu(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handlePlaceOrder = async () => {
    if (!user) return setError('Please login to place an order');
    if (cart.length === 0) return setError('Your cart is empty');
    setPlacing(true);
    setMsg('');
    setError('');

    try {
      await axios.post(
        'http://localhost:5000/api/orders',
        {
          order_type: orderType,
          room_id: orderType === 'room_service' ? roomId : null,
          items: cart.map(i => ({ menu_item_id: i.menu_item_id, quantity: i.quantity }))
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMsg('Order placed successfully! 🍽️');
      clearCart();
    } catch (err) {
      setError(err.response?.data?.message || t.common.error);
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return <p style={styles.center}>{t.common.loading}</p>;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '32px', maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>

      {/* ── Left: Menu Items ── */}
      <div>
        <h1 style={styles.title}><span className='gold-text'>{t.menu.title}</span></h1>

        {menu.length === 0 ? (
          <p style={styles.center}>No menu items yet.</p>
        ) : (
          menu.map(category => (
            <div key={category.id} style={{ marginBottom: '40px' }}>
              <h2 style={styles.catTitle}>{category.name}</h2>
              <div style={styles.grid}>
                {category.items.map(item => (
                  <div className='card' key={item.id} style={styles.itemCard}>
                    {item.image_url ? (
                      <img
                        src={`http://localhost:5000/${item.image_url}`}
                        alt={item.name}
                        style={styles.itemImage}
                      />
                    ) : (
                      <div style={styles.noImage}>🍽️</div>
                    )}
                    <div style={{ padding: '14px' }}>
                      <h3 style={styles.itemName}>{item.name}</h3>
                      {item.description && (
                        <p style={styles.itemDesc}>{item.description}</p>
                      )}
                      <div style={styles.itemFooter}>
                        <span style={styles.price}>{item.price} {t.common.etb}</span>
                        <button
                          className='btn-gold'
                          onClick={() => addToCart({
                            menu_item_id: item.id,
                            name: item.name,
                            price: item.price
                          })}
                          style={{ padding: '6px 14px', fontSize: '0.85rem' }}
                          disabled={!item.is_available}
                        >
                          {item.is_available ? '+ ' + t.menu.order : 'Unavailable'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* ── Right: Cart ── */}
      <div>
        <div className='card' style={{ position: 'sticky', top: '80px' }}>
          <h2 style={styles.cartTitle}>
            🛒 {t.menu.cart}
            {cartCount > 0 && (
              <span style={styles.badge}>{cartCount}</span>
            )}
          </h2>

          {cart.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{t.menu.empty_cart}</p>
          ) : (
            <>
              {cart.map(item => (
                <div key={item.menu_item_id} style={styles.cartItem}>
                  <div>
                    <p style={{ color: 'var(--text-primary)', fontSize: '0.9rem' }}>{item.name}</p>
                    <p style={{ color: 'var(--gold)', fontSize: '0.85rem' }}>
                      {item.price * item.quantity} {t.common.etb}
                    </p>
                  </div>
                  <div style={styles.qtyControls}>
                    <button
                      onClick={() => removeFromCart(item.menu_item_id)}
                      style={styles.qtyBtn}
                    >−</button>
                    <span style={{ color: 'var(--text-primary)', minWidth: '20px', textAlign: 'center' }}>
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => addToCart(item)}
                      style={styles.qtyBtn}
                    >+</button>
                  </div>
                </div>
              ))}

              {/* Total */}
              <div style={styles.cartTotal}>
                <span style={{ color: 'var(--text-muted)' }}>Total</span>
                <span style={{ color: 'var(--gold)', fontWeight: '700' }}>
                  {cartTotal.toFixed(2)} {t.common.etb}
                </span>
              </div>

              {/* Order type */}
              <div style={styles.field}>
                <label style={styles.label}>Order Type</label>
                <select value={orderType} onChange={e => setOrderType(e.target.value)}>
                  <option value='dine_in'>{t.menu.dine_in}</option>
                  <option value='room_service'>{t.menu.room_service}</option>
                </select>
              </div>

              {/* Room ID for room service */}
              {orderType === 'room_service' && (
                <div style={styles.field}>
                  <label style={styles.label}>Room ID</label>
                  <input
                    type='number'
                    value={roomId}
                    onChange={e => setRoomId(e.target.value)}
                    placeholder='Enter your room ID'
                  />
                </div>
              )}

              {msg && <p style={styles.success}>{msg}</p>}
              {error && <p style={styles.error}>{error}</p>}

              <button
                className='btn-gold'
                onClick={handlePlaceOrder}
                disabled={placing}
                style={{ width: '100%', padding: '12px', marginTop: '12px' }}
              >
                {placing ? t.common.loading : t.menu.place_order}
              </button>

              <button
                className='btn-outline'
                onClick={clearCart}
                style={{ width: '100%', padding: '10px', marginTop: '8px' }}
              >
                Clear Cart
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  title: { fontSize: '2rem', fontWeight: '700', marginBottom: '28px' },
  catTitle: {
    fontSize: '1.3rem', fontWeight: '700',
    color: 'var(--gold)', marginBottom: '16px',
    borderBottom: '1px solid var(--gold-border)', paddingBottom: '8px'
  },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' },
  itemCard: { padding: 0, overflow: 'hidden' },
  itemImage: { width: '100%', height: '160px', objectFit: 'cover' },
  noImage: { width: '100%', height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', background: 'var(--bg-surface)' },
  itemName: { color: 'var(--text-primary)', marginBottom: '4px', fontSize: '1rem' },
  itemDesc: { color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '10px' },
  itemFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  price: { color: 'var(--gold)', fontWeight: '700' },
  cartTitle: { fontSize: '1.2rem', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' },
  badge: { background: 'var(--gold)', color: '#0A0F1E', borderRadius: '50%', padding: '2px 8px', fontSize: '0.8rem', fontWeight: '700' },
  cartItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' },
  qtyControls: { display: 'flex', alignItems: 'center', gap: '8px' },
  qtyBtn: { background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)', width: '28px', height: '28px', borderRadius: '6px', cursor: 'pointer', fontSize: '1rem' },
  cartTotal: { display: 'flex', justifyContent: 'space-between', padding: '12px 0', marginBottom: '12px', borderTop: '1px solid var(--border)' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' },
  label: { color: 'var(--text-muted)', fontSize: '0.85rem' },
  success: { color: '#4ade80', fontSize: '0.9rem', marginTop: '8px' },
  error: { color: '#f87171', fontSize: '0.9rem', marginTop: '8px' },
  center: { textAlign: 'center', color: 'var(--text-muted)', padding: '60px 0' },
};