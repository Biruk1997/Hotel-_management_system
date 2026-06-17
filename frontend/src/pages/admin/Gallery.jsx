// admin/Gallery.jsx — Admin can upload and delete gallery photos

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext.jsx';

const CATEGORIES = ['rooms', 'food', 'events', 'facilities'];

export default function AdminGallery() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [photos, setPhotos] = useState([]);
  const [category, setCategory] = useState('rooms');
  const [caption, setCaption] = useState('');
  const [captionAm, setCaptionAm] = useState('');
  const [image, setImage] = useState(null);
  const [filter, setFilter] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/login'); return; }
    fetchPhotos();
  }, [user, filter]);

  const fetchPhotos = async () => {
    const params = filter ? { category: filter } : {};
    const res = await axios.get('http://localhost:5000/api/gallery', { params });
    setPhotos(res.data);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!image) return setMsg('Please select an image');
    setLoading(true);
    setMsg('');

    const data = new FormData();
    data.append('category', category);
    data.append('caption', caption);
    data.append('caption_am', captionAm);
    data.append('image', image);

    try {
      await axios.post('http://localhost:5000/api/gallery', data, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      setMsg('Photo uploaded successfully!');
      setCaption('');
      setCaptionAm('');
      setImage(null);
      fetchPhotos();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error uploading photo');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this photo?')) return;
    await axios.delete(`http://localhost:5000/api/gallery/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchPhotos();
  };

  return (
    <div className='page-container'>
      <h1 style={styles.title}>🖼️ <span className='gold-text'>Manage Gallery</span></h1>

      {msg && <p style={styles.msg}>{msg}</p>}

      {/* ── Upload Form ── */}
      <div className='card' style={{ marginBottom: '32px' }}>
        <h2 style={styles.sectionTitle}>Upload Photo</h2>
        <form onSubmit={handleUpload} style={styles.form}>
          <div style={styles.grid2}>
            <div style={styles.field}>
              <label style={styles.label}>Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)}>
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Image</label>
              <input
                type='file'
                accept='image/*'
                onChange={e => setImage(e.target.files[0])}
                style={{ background: 'none', border: 'none', padding: 0 }}
              />
            </div>
          </div>

          <div style={styles.grid2}>
            <div style={styles.field}>
              <label style={styles.label}>Caption (EN)</label>
              <input
                value={caption}
                onChange={e => setCaption(e.target.value)}
                placeholder='Optional caption'
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Caption (አማ)</label>
              <input
                value={captionAm}
                onChange={e => setCaptionAm(e.target.value)}
                placeholder='የፎቶ መግለጫ'
              />
            </div>
          </div>

          <button
            className='btn-gold'
            type='submit'
            disabled={loading}
            style={{ width: '100%', padding: '12px' }}
          >
            {loading ? 'Uploading...' : 'Upload Photo'}
          </button>
        </form>
      </div>

      {/* ── Filter ── */}
      <div style={styles.filterRow}>
        <button
          className={filter === '' ? 'btn-gold' : 'btn-outline'}
          onClick={() => setFilter('')}
          style={{ padding: '8px 16px' }}
        >
          All
        </button>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            className={filter === cat ? 'btn-gold' : 'btn-outline'}
            onClick={() => setFilter(cat)}
            style={{ padding: '8px 16px', textTransform: 'capitalize' }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* ── Photos Grid ── */}
      {photos.length === 0 ? (
        <p style={styles.center}>No photos yet.</p>
      ) : (
        <div style={styles.grid}>
          {photos.map(photo => (
            <div key={photo.id} style={styles.photoCard}>
              <img
                src={`http://localhost:5000/${photo.image_url}`}
                alt={photo.caption || 'gallery'}
                style={styles.photo}
              />
              <div style={styles.photoInfo}>
                <span style={styles.catBadge}>{photo.category}</span>
                {photo.caption && (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '6px 0' }}>
                    {photo.caption}
                  </p>
                )}
                <button
                  onClick={() => handleDelete(photo.id)}
                  style={styles.deleteBtn}
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  title: { fontSize: '2rem', fontWeight: '700', marginBottom: '28px' },
  sectionTitle: { fontSize: '1.1rem', fontWeight: '700', marginBottom: '16px' },
  msg: { color: 'var(--gold)', marginBottom: '16px' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { color: 'var(--text-muted)', fontSize: '0.9rem' },
  filterRow: { display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '24px' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: '20px'
  },
  photoCard: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: '10px',
    overflow: 'hidden'
  },
  photo: { width: '100%', height: '180px', objectFit: 'cover' },
  photoInfo: { padding: '12px' },
  catBadge: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--gold-border)',
    color: 'var(--gold)',
    padding: '3px 10px',
    borderRadius: '20px',
    fontSize: '0.8rem',
    textTransform: 'capitalize'
  },
  deleteBtn: {
    background: 'rgba(248,113,113,0.1)',
    border: '1px solid #f87171',
    color: '#f87171',
    padding: '6px 12px',
    borderRadius: '6px',
    fontSize: '0.85rem',
    cursor: 'pointer',
    marginTop: '8px',
    width: '100%'
  },
  center: { textAlign: 'center', padding: '40px', color: 'var(--text-muted)' },
};