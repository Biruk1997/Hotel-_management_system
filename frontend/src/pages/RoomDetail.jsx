// RoomDetail.jsx — Single room page with images, details and booking form

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../context/LangContext.jsx';

export default function RoomDetail() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const { t } = useLang();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mainImage, setMainImage] = useState(null);

  // Booking form state
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [useLoyalty, setUseLoyalty] = useState(false);
  const [bookingMsg, setBookingMsg] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  // Review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    fetchRoom();
    fetchReviews();
  }, [id]);

  const fetchRoom = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/rooms/${id}`);
      setRoom(res.data);
      // Set main image
      const main = res.data.images?.find(img => img.is_main);
      setMainImage(main?.image_url || res.data.images?.[0]?.image_url || null);
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/reviews/room/${id}`);
      setReviews(res.data.reviews);
      setAvgRating(res.data.avgRating);
    } catch {}
  };

  // Calculate number of nights
  const nights = checkIn && checkOut
    ? Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24))
    : 0;

  const totalPrice = nights > 0 && room ? (room.price_per_night * nights).toFixed(2) : 0;

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setBookingError('');
    setBookingMsg('');
    setBookingLoading(true);

    try {
      await axios.post(
        'http://localhost:5000/api/bookings',
        {
          room_id: id,
          check_in_date: checkIn,
          check_out_date: checkOut,
          use_loyalty_points: useLoyalty
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setBookingMsg(t.booking.success);
      setCheckIn('');
      setCheckOut('');
    } catch (err) {
      setBookingError(err.response?.data?.message || t.common.error);
    } finally {
      setBookingLoading(false);
    }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    try {
      await axios.post(
        'http://localhost:5000/api/reviews',
        { room_id: id, rating, comment },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReviewMsg('Review submitted!');
      setComment('');
      fetchReviews();
    } catch (err) {
      setReviewMsg(err.response?.data?.message || t.common.error);
    }
  };

  if (loading) return <p style={styles.center}>{t.common.loading}</p>;
  if (!room) return <p style={styles.center}>Room not found.</p>;

  return (
    <div className='page-container'>
      <div style={styles.layout}>

        {/* ── Left: Images + Details ── */}
        <div style={styles.left}>
          {/* Main image */}
          {mainImage ? (
            <img
              src={`http://localhost:5000/${mainImage}`}
              alt={room.name}
              style={styles.mainImage}
            />
          ) : (
            <div style={styles.noImage}>🏨</div>
          )}

          {/* Thumbnail images */}
          {room.images?.length > 1 && (
            <div style={styles.thumbnails}>
              {room.images.map(img => (
                <img
                  key={img.id}
                  src={`http://localhost:5000/${img.image_url}`}
                  alt='room'
                  style={{
                    ...styles.thumb,
                    border: mainImage === img.image_url
                      ? '2px solid var(--gold)'
                      : '2px solid transparent'
                  }}
                  onClick={() => setMainImage(img.image_url)}
                />
              ))}
            </div>
          )}

          {/* Room details */}
          <div className='card' style={{ marginTop: '24px' }}>
            <h1 style={styles.roomTitle}>{room.name}</h1>
            {room.name_am && (
              <p style={{ color: 'var(--text-muted)', marginBottom: '8px' }}>{room.name_am}</p>
            )}

            <div style={styles.tags}>
              <span style={styles.tag}>🏢 {t.rooms.floor} {room.floor_number}</span>
              <span style={styles.tag}>🚪 {t.rooms.room_number} {room.room_number}</span>
              <span style={styles.tag}>🛏️ {room.num_beds} {room.bed_type}</span>
              <span style={styles.tag}>👤 {t.rooms.capacity}: {room.capacity}</span>
              {room.has_hot_shower && <span style={styles.tag}>🚿 {t.rooms.hot_shower}</span>}
              {room.has_cold_shower && <span style={styles.tag}>❄️ {t.rooms.cold_shower}</span>}
              {room.view_type && <span style={styles.tag}>🪟 {room.view_type}</span>}
            </div>

            {room.description && (
              <p style={styles.description}>{room.description}</p>
            )}

            <p style={styles.price}>
              {room.price_per_night} {t.common.etb}
              <span style={{ color: 'var(--text-muted)', fontSize: '1rem', fontWeight: '400' }}>
                /{t.rooms.per_night}
              </span>
            </p>
          </div>

          {/* ── Reviews ── */}
          <div className='card' style={{ marginTop: '24px' }}>
            <h2 style={styles.sectionTitle}>
              ⭐ Reviews {avgRating && <span className='gold-text'>({avgRating}/5)</span>}
            </h2>

            {reviews.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No reviews yet.</p>
            ) : (
              reviews.map(r => (
                <div key={r.id} style={styles.review}>
                  <div style={styles.reviewHeader}>
                    <span style={{ fontWeight: '600' }}>{r.customer_name}</span>
                    <span style={{ color: 'var(--gold)' }}>{'⭐'.repeat(r.rating)}</span>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{r.comment}</p>
                </div>
              ))
            )}

            {/* Review form */}
            {user && (
              <form onSubmit={handleReview} style={{ marginTop: '20px' }}>
                <h3 style={{ marginBottom: '12px', color: 'var(--text-primary)' }}>
                  Leave a Review
                </h3>
                <select
                  value={rating}
                  onChange={e => setRating(Number(e.target.value))}
                  style={{ marginBottom: '10px' }}
                >
                  {[5, 4, 3, 2, 1].map(n => (
                    <option key={n} value={n}>{n} ⭐</option>
                  ))}
                </select>
                <textarea
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder='Share your experience...'
                  rows={3}
                  style={{ marginBottom: '10px' }}
                />
                <button className='btn-gold' type='submit'>Submit Review</button>
                {reviewMsg && <p style={{ color: 'var(--gold)', marginTop: '8px' }}>{reviewMsg}</p>}
              </form>
            )}
          </div>
        </div>

        {/* ── Right: Booking Form ── */}
        <div style={styles.right}>
          <div className='card' style={{ position: 'sticky', top: '80px' }}>
            <h2 style={styles.sectionTitle}>{t.booking.title}</h2>

            {bookingMsg && (
              <p style={styles.success}>{bookingMsg}</p>
            )}
            {bookingError && (
              <p style={styles.error}>{bookingError}</p>
            )}

            <form onSubmit={handleBooking} style={styles.form}>
              <div style={styles.field}>
                <label style={styles.label}>{t.booking.check_in}</label>
                <input
                  type='date'
                  value={checkIn}
                  onChange={e => setCheckIn(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>{t.booking.check_out}</label>
                <input
                  type='date'
                  value={checkOut}
                  onChange={e => setCheckOut(e.target.value)}
                  min={checkIn || new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              {/* Show total price */}
              {nights > 0 && (
                <div style={styles.priceBreakdown}>
                  <p>{nights} {t.booking.nights} × {room.price_per_night} {t.common.etb}</p>
                  <p style={{ color: 'var(--gold)', fontWeight: '700', fontSize: '1.1rem' }}>
                    {t.booking.total}: {totalPrice} {t.common.etb}
                  </p>
                </div>
              )}

              {/* Loyalty points toggle */}
              {user && (
                <label style={styles.checkboxLabel}>
                  <input
                    type='checkbox'
                    checked={useLoyalty}
                    onChange={e => setUseLoyalty(e.target.checked)}
                    style={{ width: 'auto', marginRight: '8px' }}
                  />
                  {t.booking.use_points}
                </label>
              )}

              <button
                className='btn-gold'
                type='submit'
                disabled={bookingLoading || !room.is_available}
                style={{ width: '100%', padding: '12px', fontSize: '1rem' }}
              >
                {!room.is_available
                  ? t.rooms.unavailable
                  : bookingLoading
                  ? t.common.loading
                  : t.booking.confirm}
              </button>

              {!user && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center' }}>
                  Please <a href='/login'>login</a> to book this room
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  layout: {
    display: 'grid',
    gridTemplateColumns: '1fr 360px',
    gap: '32px',
    alignItems: 'start',
  },
  left: {},
  right: {},
  mainImage: {
    width: '100%',
    height: '400px',
    objectFit: 'cover',
    borderRadius: '10px',
    border: '1px solid var(--border)',
  },
  noImage: {
    width: '100%',
    height: '400px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '4rem',
    background: 'var(--bg-card)',
    borderRadius: '10px',
  },
  thumbnails: {
    display: 'flex',
    gap: '10px',
    marginTop: '12px',
    flexWrap: 'wrap',
  },
  thumb: {
    width: '80px',
    height: '60px',
    objectFit: 'cover',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  roomTitle: {
    fontSize: '1.6rem',
    fontWeight: '700',
    marginBottom: '4px',
  },
  tags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    margin: '16px 0',
  },
  tag: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: '20px',
    padding: '4px 12px',
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
  },
  description: {
    color: 'var(--text-muted)',
    lineHeight: 1.7,
    marginBottom: '16px',
  },
  price: {
    color: 'var(--gold)',
    fontWeight: '700',
    fontSize: '1.5rem',
  },
  sectionTitle: {
    fontSize: '1.2rem',
    fontWeight: '700',
    marginBottom: '16px',
    color: 'var(--text-primary)',
  },
  review: {
    borderTop: '1px solid var(--border)',
    paddingTop: '12px',
    marginTop: '12px',
  },
  reviewHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '6px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
  },
  priceBreakdown: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border)',
    borderRadius: '8px',
    padding: '12px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    color: 'var(--text-muted)',
    fontSize: '0.95rem',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
    cursor: 'pointer',
  },
  success: {
    background: 'rgba(74, 222, 128, 0.1)',
    border: '1px solid #4ade80',
    color: '#4ade80',
    padding: '10px 14px',
    borderRadius: '6px',
    marginBottom: '12px',
  },
  error: {
    background: 'rgba(248, 113, 113, 0.1)',
    border: '1px solid #f87171',
    color: '#f87171',
    padding: '10px 14px',
    borderRadius: '6px',
    marginBottom: '12px',
  },
  center: {
    textAlign: 'center',
    color: 'var(--text-muted)',
    padding: '80px 0',
  },
};