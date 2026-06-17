// admin/Rooms.jsx — Admin can add, edit and delete rooms

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext.jsx';

const EMPTY_FORM = {
  name: '', name_am: '', description: '', description_am: '',
  floor_number: '', room_number: '', bed_type: 'single', num_beds: 1,
  has_hot_shower: false, has_cold_shower: false, view_type: '',
  price_per_night: '', capacity: 1, is_available: true
};

export default function AdminRooms() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [images, setImages] = useState([]);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/login'); return; }
    fetchRooms();
  }, [user]);

  const fetchRooms = async () => {
    const res = await axios.get('http://localhost:5000/api/rooms');
    setRooms(res.data);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');

    // Use FormData to send images + fields together
    const data = new FormData();
    Object.entries(form).forEach(([key, val]) => data.append(key, val));
    images.forEach(img => data.append('images', img));

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      };

      if (editId) {
        await axios.put(`http://localhost:5000/api/rooms/${editId}`, data, { headers });
        setMsg('Room updated successfully!');
      } else {
        await axios.post('http://localhost:5000/api/rooms', data, { headers });
        setMsg('Room added successfully!');
      }

      setForm(EMPTY_FORM);
      setImages([]);
      setEditId(null);
      setShowForm(false);
      fetchRooms();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error saving room');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (room) => {
    setForm({
      name: room.name || '',
      name_am: room.name_am || '',
      description: room.description || '',
      description_am: room.description_am || '',
      floor_number: room.floor_number || '',
      room_number: room.room_number || '',
      bed_type: room.bed_type || 'single',
      num_beds: room.num_beds || 1,
      has_hot_shower: room.has_hot_shower || false,
      has_cold_shower: room.has_cold_shower || false,
      view_type: room.view_type || '',
      price_per_night: room.price_per_night || '',
      capacity: room.capacity || 1,
      is_available: room.is_available ?? true
    });
    setEditId(room.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this room?')) return;
    await axios.delete(`http://localhost:5000/api/rooms/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchRooms();
  };

  return (
    <div className='page-container'>
      <div style={styles.header}>
        <h1 style={styles.title}>🏨 <span className='gold-text'>Manage Rooms</span></h1>
        <button className='btn-gold' onClick={() => { setShowForm(!showForm); setEditId(null); setForm(EMPTY_FORM); }}>
          {showForm ? '✕ Close' : '+ Add Room'}
        </button>
      </div>

      {/* ── Add / Edit Form ── */}
      {showForm && (
        <div className='card' style={{ marginBottom: '32px' }}>
          <h2 style={styles.formTitle}>{editId ? 'Edit Room' : 'Add New Room'}</h2>
          {msg && <p style={styles.msg}>{msg}</p>}

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.grid2}>
              <div style={styles.field}>
                <label style={styles.label}>Room Name (EN)</label>
                <input name='name' value={form.name} onChange={handleChange} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Room Name (አማ)</label>
                <input name='name_am' value={form.name_am} onChange={handleChange} />
              </div>
            </div>

            <div style={styles.grid2}>
              <div style={styles.field}>
                <label style={styles.label}>Floor Number</label>
                <input name='floor_number' type='number' value={form.floor_number} onChange={handleChange} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Room Number</label>
                <input name='room_number' value={form.room_number} onChange={handleChange} required />
              </div>
            </div>

            <div style={styles.grid2}>
              <div style={styles.field}>
                <label style={styles.label}>Bed Type</label>
                <select name='bed_type' value={form.bed_type} onChange={handleChange}>
                  <option value='single'>Single</option>
                  <option value='double'>Double</option>
                </select>
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Number of Beds</label>
                <input name='num_beds' type='number' min='1' value={form.num_beds} onChange={handleChange} required />
              </div>
            </div>

            <div style={styles.grid2}>
              <div style={styles.field}>
                <label style={styles.label}>Price per Night (ETB)</label>
                <input name='price_per_night' type='number' value={form.price_per_night} onChange={handleChange} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Capacity (persons)</label>
                <input name='capacity' type='number' min='1' value={form.capacity} onChange={handleChange} required />
              </div>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>View Type (e.g. Mountain, City)</label>
              <input name='view_type' value={form.view_type} onChange={handleChange} />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Description (EN)</label>
              <textarea name='description' value={form.description} onChange={handleChange} rows={3} />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Description (አማ)</label>
              <textarea name='description_am' value={form.description_am} onChange={handleChange} rows={3} />
            </div>

            {/* Checkboxes */}
            <div style={styles.checkboxRow}>
              <label style={styles.checkboxLabel}>
                <input type='checkbox' name='has_hot_shower' checked={form.has_hot_shower} onChange={handleChange} style={{ width: 'auto' }} />
                🚿 Hot Shower
              </label>
              <label style={styles.checkboxLabel}>
                <input type='checkbox' name='has_cold_shower' checked={form.has_cold_shower} onChange={handleChange} style={{ width: 'auto' }} />
                ❄️ Cold Shower
              </label>
              <label style={styles.checkboxLabel}>
                <input type='checkbox' name='is_available' checked={form.is_available} onChange={handleChange} style={{ width: 'auto' }} />
                ✅ Available
              </label>
            </div>

            {/* Image upload */}
            <div style={styles.field}>
              <label style={styles.label}>Room Images</label>
              <input
                type='file'
                multiple
                accept='image/*'
                onChange={e => setImages(Array.from(e.target.files))}
                style={{ background: 'none', border: 'none', padding: 0 }}
              />
            </div>

            <button className='btn-gold' type='submit' disabled={loading} style={{ width: '100%', padding: '12px' }}>
              {loading ? 'Saving...' : editId ? 'Update Room' : 'Add Room'}
            </button>
          </form>
        </div>
      )}

      {/* ── Rooms Table ── */}
      <div className='card' style={{ padding: 0, overflow: 'hidden' }}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              <th style={styles.th}>Room</th>
              <th style={styles.th}>Floor</th>
              <th style={styles.th}>Bed</th>
              <th style={styles.th}>Price</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rooms.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  No rooms yet. Add one above.
                </td>
              </tr>
            ) : rooms.map(room => (
              <tr key={room.id} style={styles.tr}>
                <td style={styles.td}>
                  <strong style={{ color: 'var(--text-primary)' }}>{room.name}</strong>
                  <br />
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>#{room.room_number}</span>
                </td>
                <td style={styles.td}>{room.floor_number}</td>
                <td style={styles.td}>{room.bed_type}</td>
                <td style={styles.td}><span className='gold-text'>{room.price_per_night} ETB</span></td>
                <td style={styles.td}>
                  <span style={{ color: room.is_available ? '#4ade80' : '#f87171', fontSize: '0.85rem' }}>
                    {room.is_available ? 'Available' : 'Unavailable'}
                  </span>
                </td>
                <td style={styles.td}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button className='btn-outline' onClick={() => handleEdit(room)} style={{ padding: '6px 14px', fontSize: '0.85rem' }}>
                      Edit
                    </button>
                    <button onClick={() => handleDelete(room.id)} style={styles.deleteBtn}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '28px',
  },
  title: { fontSize: '2rem', fontWeight: '700' },
  formTitle: { fontSize: '1.2rem', fontWeight: '700', marginBottom: '20px' },
  msg: { color: 'var(--gold)', marginBottom: '16px' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { color: 'var(--text-muted)', fontSize: '0.9rem' },
  checkboxRow: { display: 'flex', gap: '24px', flexWrap: 'wrap' },
  checkboxLabel: { display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', cursor: 'pointer' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' },
  th: { padding: '14px 16px', textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '600' },
  tr: { borderBottom: '1px solid var(--border)' },
  td: { padding: '14px 16px', color: 'var(--text-muted)', fontSize: '0.9rem' },
  deleteBtn: {
    background: 'rgba(248,113,113,0.1)',
    border: '1px solid #f87171',
    color: '#f87171',
    padding: '6px 14px',
    borderRadius: '6px',
    fontSize: '0.85rem',
    cursor: 'pointer'
  }
};