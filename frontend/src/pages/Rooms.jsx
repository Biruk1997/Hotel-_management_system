// Rooms.jsx — Shows all rooms with floor and bed type filters

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useLang } from '../context/LangContext.jsx';

export default function Rooms() {
  const { t } = useLang();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [floor, setFloor] = useState('');
  const [bedType, setBedType] = useState('');

  useEffect(() => {
    fetchRooms();
  }, [floor, bedType]);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const params = {};
      if (floor) params.floor = floor;
      if (bedType) params.bed_type = bedType;
      const res = await axios.get('http://localhost:5000/api/rooms', { params });
      setRooms(res.data);
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='page-container'>
      <h1 style={styles.title}>
        <span className='gold-text'>{t.rooms.title}</span>
      </h1>

      {/* ── Filters ── */}
      <div style={styles.filters}>
        <select value={floor} onChange={e => setFloor(e.target.value)} style={styles.select}>
          <option value=''>{t.rooms.all_floors}</option>
          {[1, 2, 3, 4, 5].map(f => (
            <option key={f} value={f}>{t.rooms.floor} {f}</option>
          ))}
        </select>

        <select value={bedType} onChange={e => setBedType(e.target.value)} style={styles.select}>
          <option value=''>{t.rooms.all_beds}</option>
          <option value='single'>{t.rooms.single}</option>
          <option value='double'>{t.rooms.double}</option>
        </select>
      </div>

      {/* ── Rooms Grid ── */}
      {loading ? (
        <p style={styles.center}>{t.common.loading}</p>
      ) : rooms.length === 0 ? (
        <p style={styles.center}>No rooms found.</p>
      ) : (
        <div style={styles.grid}>
          {rooms.map(room => (
            <Link to={`/rooms/${room.id}`} key={room.id} style={{ textDecoration: 'none' }}>
              <div className='card' style={styles.card}>
                {/* Room image */}
                {room.main_image ? (
                  <img
                    src={`http://localhost:5000/${room.main_image}`}
                    alt={room.name}
                    style={styles.image}
                  />
                ) : (
                  <div style={styles.noImage}>🏨</div>
                )}

                <div style={{ padding: '16px' }}>
                  <div style={styles.cardHeader}>
                    <h3 style={styles.roomName}>{room.name}</h3>
                    <span style={{
                      color: room.is_available ? '#4ade80' : '#f87171',
                      fontSize: '0.8rem',
                      fontWeight: '600'
                    }}>
                      {room.is_available ? t.rooms.available : t.rooms.unavailable}
                    </span>
                  </div>

                  <p style={styles.meta}>
                    {t.rooms.floor} {room.floor_number} ·
                    {t.rooms.room_number} {room.room_number} ·
                    {room.bed_type === 'single' ? t.rooms.single : t.rooms.double}
                  </p>

                  {/* Amenities */}
                  <div style={styles.amenities}>
                    {room.has_hot_shower && (
                      <span style={styles.tag}>🚿 {t.rooms.hot_shower}</span>
                    )}
                    {room.has_cold_shower && (
                      <span style={styles.tag}>❄️ {t.rooms.cold_shower}</span>
                    )}
                    {room.view_type && (
                      <span style={styles.tag}>🪟 {room.view_type}</span>
                    )}
                  </div>

                  <div style={styles.footer}>
                    <span style={styles.price}>
                      {room.price_per_night} {t.common.etb}
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '400' }}>
                        /{t.rooms.per_night}
                      </span>
                    </span>
                    <span style={styles.capacity}>
                      👤 {room.capacity}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  title: {
    fontSize: '2rem',
    fontWeight: '700',
    marginBottom: '28px',
  },
  filters: {
    display: 'flex',
    gap: '16px',
    marginBottom: '32px',
    flexWrap: 'wrap',
  },
  select: {
    width: 'auto',
    minWidth: '160px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '24px',
  },
  card: {
    padding: 0,
    overflow: 'hidden',
    transition: 'border-color 0.2s, transform 0.2s',
    cursor: 'pointer',
  },
  image: {
    width: '100%',
    height: '210px',
    objectFit: 'cover',
  },
  noImage: {
    width: '100%',
    height: '210px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '3rem',
    background: 'var(--bg-surface)',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '6px',
  },
  roomName: {
    color: 'var(--text-primary)',
    fontSize: '1.1rem',
  },
  meta: {
    color: 'var(--text-muted)',
    fontSize: '0.85rem',
    marginBottom: '12px',
  },
  amenities: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    marginBottom: '14px',
  },
  tag: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: '20px',
    padding: '4px 10px',
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    color: 'var(--gold)',
    fontWeight: '700',
    fontSize: '1.1rem',
  },
  capacity: {
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
  },
  center: {
    textAlign: 'center',
    color: 'var(--text-muted)',
    padding: '60px 0',
  },
};