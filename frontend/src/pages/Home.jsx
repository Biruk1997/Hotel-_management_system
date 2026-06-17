// Home.jsx — Landing page with hero, featured rooms and featured menu

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useLang } from '../context/LangContext.jsx';

export default function Home() {
  const { t } = useLang();
  const [rooms, setRooms] = useState([]);
  const [menu, setMenu] = useState([]);

  // Fetch featured rooms and menu items on load
  useEffect(() => {
    axios.get('http://localhost:5000/api/rooms')
      .then(res => setRooms(res.data.slice(0, 3))) // Show only first 3
      .catch(() => {});

    axios.get('http://localhost:5000/api/menu')
      .then(res => {
        // Flatten all menu items from all categories and show first 4
        const allItems = res.data.flatMap(cat => cat.items);
        setMenu(allItems.slice(0, 4));
      })
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* ── Hero Section ── */}
      <section style={styles.hero}>
        <div style={styles.heroOverlay}>
          <h1 style={styles.heroTitle}>{t.home.hero_title}</h1>
          <p style={styles.heroSubtitle}>{t.home.hero_subtitle}</p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to='/rooms'>
              <button className='btn-gold' style={{ padding: '14px 32px', fontSize: '1rem' }}>
                {t.home.book_now}
              </button>
            </Link>
            <Link to='/rooms'>
              <button className='btn-outline' style={{ padding: '14px 32px', fontSize: '1rem' }}>
                {t.home.explore_rooms}
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Featured Rooms ── */}
      <section style={styles.section}>
        <div className='page-container'>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>
              <span className='gold-text'>{t.home.featured_rooms}</span>
            </h2>
            <Link to='/rooms' style={styles.viewAll}>{t.home.view_all} →</Link>
          </div>

          {rooms.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>
              No rooms added yet.
            </p>
          ) : (
            <div style={styles.grid}>
              {rooms.map(room => (
                <Link to={`/rooms/${room.id}`} key={room.id} style={{ textDecoration: 'none' }}>
                  <div className='card' style={styles.roomCard}>
                    {/* Room image */}
                    {room.main_image ? (
                      <img
                        src={`http://localhost:5000/${room.main_image}`}
                        alt={room.name}
                        style={styles.roomImage}
                      />
                    ) : (
                      <div style={styles.noImage}>🏨</div>
                    )}
                    <div style={{ padding: '16px' }}>
                      <h3 style={styles.roomName}>{room.name}</h3>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '12px' }}>
                        {t.rooms.floor} {room.floor_number} · {t.rooms.room_number} {room.room_number}
                      </p>
                      <div style={styles.roomFooter}>
                        <span style={styles.price}>
                          {room.price_per_night} {t.common.etb}
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                            /{t.rooms.per_night}
                          </span>
                        </span>
                        <span style={{
                          color: room.is_available ? '#4ade80' : '#f87171',
                          fontSize: '0.85rem'
                        }}>
                          {room.is_available ? t.rooms.available : t.rooms.unavailable}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Featured Menu ── */}
      <section style={{ ...styles.section, background: 'var(--bg-card)' }}>
        <div className='page-container'>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>
              <span className='gold-text'>{t.home.featured_menu}</span>
            </h2>
            <Link to='/menu' style={styles.viewAll}>{t.home.view_all} →</Link>
          </div>

          {menu.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>
              No menu items added yet.
            </p>
          ) : (
            <div style={styles.grid}>
              {menu.map(item => (
                <div className='card' key={item.id} style={styles.menuCard}>
                  {item.image_url ? (
                    <img
                      src={`http://localhost:5000/${item.image_url}`}
                      alt={item.name}
                      style={styles.menuImage}
                    />
                  ) : (
                    <div style={styles.noImage}>🍽️</div>
                  )}
                  <div style={{ padding: '16px' }}>
                    <h3 style={styles.roomName}>{item.name}</h3>
                    <p style={{ color: 'var(--gold)', fontWeight: '600' }}>
                      {item.price} {t.common.etb}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={styles.footer}>
        <p style={{ color: 'var(--text-muted)' }}>
          © 2024 Lal Hotel · Woldiya, Ethiopia
        </p>
      </footer>
    </div>
  );
}

const styles = {
  hero: {
    minHeight: '90vh',
    background: `linear-gradient(135deg, #0A0F1E 0%, #1A2235 50%, #0A0F1E 100%)`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderBottom: '1px solid var(--gold-border)',
  },
  heroOverlay: {
    textAlign: 'center',
    padding: '40px 20px',
    maxWidth: '700px',
  },
  heroTitle: {
    fontSize: 'clamp(2rem, 5vw, 3.5rem)',
    fontWeight: '700',
    color: 'var(--text-primary)',
    marginBottom: '16px',
    lineHeight: 1.2,
  },
  heroSubtitle: {
    fontSize: 'clamp(1rem, 2vw, 1.25rem)',
    color: 'var(--text-muted)',
    marginBottom: '32px',
    lineHeight: 1.6,
  },
  section: {
    padding: '60px 0',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '32px',
  },
  sectionTitle: {
    fontSize: '1.8rem',
    fontWeight: '700',
  },
  viewAll: {
    color: 'var(--gold)',
    textDecoration: 'none',
    fontSize: '0.95rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '24px',
  },
  roomCard: {
    padding: 0,
    overflow: 'hidden',
    transition: 'border-color 0.2s, transform 0.2s',
    cursor: 'pointer',
  },
  roomImage: {
    width: '100%',
    height: '200px',
    objectFit: 'cover',
  },
  noImage: {
    width: '100%',
    height: '200px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '3rem',
    background: 'var(--bg-surface)',
  },
  roomName: {
    color: 'var(--text-primary)',
    marginBottom: '8px',
    fontSize: '1.1rem',
  },
  roomFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    color: 'var(--gold)',
    fontWeight: '700',
    fontSize: '1.1rem',
  },
  menuCard: {
    padding: 0,
    overflow: 'hidden',
  },
  menuImage: {
    width: '100%',
    height: '180px',
    objectFit: 'cover',
  },
  footer: {
    textAlign: 'center',
    padding: '32px 20px',
    borderTop: '1px solid var(--border)',
  },
};