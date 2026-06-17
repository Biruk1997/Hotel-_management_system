// admin/Menu.jsx — Admin can add, edit and delete menu categories and items

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext.jsx';

const EMPTY_ITEM = {
  category_id: '', name: '', name_am: '',
  description: '', description_am: '', price: '', is_available: true
};

export default function AdminMenu() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_ITEM);
  const [image, setImage] = useState(null);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [catName, setCatName] = useState('');
  const [catNameAm, setCatNameAm] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/login'); return; }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    const [catRes, menuRes] = await Promise.all([
      axios.get('http://localhost:5000/api/menu/categories'),
      axios.get('http://localhost:5000/api/menu')
    ]);
    setCategories(catRes.data);
    // Flatten all items from all categories
    setItems(menuRes.data.flatMap(cat => cat.items.map(item => ({ ...item, category_name: cat.name }))));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        'http://localhost:5000/api/menu/categories',
        { name: catName, name_am: catNameAm },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCatName('');
      setCatNameAm('');
      setMsg('Category added!');
      fetchData();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');

    const data = new FormData();
    Object.entries(form).forEach(([key, val]) => data.append(key, val));
    if (image) data.append('image', image);

    try {
      const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' };
      if (editId) {
        await axios.put(`http://localhost:5000/api/menu/${editId}`, data, { headers });
        setMsg('Item updated!');
      } else {
        await axios.post('http://localhost:5000/api/menu', data, { headers });
        setMsg('Item added!');
      }
      setForm(EMPTY_ITEM);
      setImage(null);
      setEditId(null);
      setShowForm(false);
      fetchData();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error saving item');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setForm({
      category_id: item.category_id,
      name: item.name || '',
      name_am: item.name_am || '',
      description: item.description || '',
      description_am: item.description_am || '',
      price: item.price || '',
      is_available: item.is_available ?? true
    });
    setEditId(item.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this item?')) return;
    await axios.delete(`http://localhost:5000/api/menu/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchData();
  };

  return (
    <div className='page-container'>
      <h1 style={styles.title}>🍽️ <span className='gold-text'>Manage Menu</span></h1>

      {msg && <p style={styles.msg}>{msg}</p>}

      {/* ── Add Category ── */}
      <div className='card' style={{ marginBottom: '24px' }}>
        <h2 style={styles.sectionTitle}>Add Category</h2>
        <form onSubmit={handleAddCategory} style={styles.catForm}>
          <input
            placeholder='Category name (EN)'
            value={catName}
            onChange={e => setCatName(e.target.value)}
            required
          />
          <input
            placeholder='Category name (አማ)'
            value={catNameAm}
            onChange={e => setCatNameAm(e.target.value)}
          />
          <button className='btn-gold' type='submit'>Add Category</button>
        </form>

        {/* Show existing categories */}
        <div style={styles.catList}>
          {categories.map(cat => (
            <span key={cat.id} style={styles.catTag}>
              {cat.name}
            </span>
          ))}
        </div>
      </div>

      {/* ── Add / Edit Item Form ── */}
      <div style={styles.header}>
        <h2 style={styles.sectionTitle}>Menu Items</h2>
        <button className='btn-gold' onClick={() => { setShowForm(!showForm); setEditId(null); setForm(EMPTY_ITEM); }}>
          {showForm ? '✕ Close' : '+ Add Item'}
        </button>
      </div>

      {showForm && (
        <div className='card' style={{ marginBottom: '24px' }}>
          <h3 style={{ marginBottom: '16px', color: 'var(--text-primary)' }}>
            {editId ? 'Edit Item' : 'New Menu Item'}
          </h3>
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>Category</label>
              <select name='category_id' value={form.category_id} onChange={handleChange} required>
                <option value=''>Select category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div style={styles.grid2}>
              <div style={styles.field}>
                <label style={styles.label}>Name (EN)</label>
                <input name='name' value={form.name} onChange={handleChange} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Name (አማ)</label>
                <input name='name_am' value={form.name_am} onChange={handleChange} />
              </div>
            </div>

            <div style={styles.grid2}>
              <div style={styles.field}>
                <label style={styles.label}>Description (EN)</label>
                <textarea name='description' value={form.description} onChange={handleChange} rows={2} />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Description (አማ)</label>
                <textarea name='description_am' value={form.description_am} onChange={handleChange} rows={2} />
              </div>
            </div>

            <div style={styles.grid2}>
              <div style={styles.field}>
                <label style={styles.label}>Price (ETB)</label>
                <input name='price' type='number' value={form.price} onChange={handleChange} required />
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

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <input type='checkbox' name='is_available' checked={form.is_available} onChange={handleChange} style={{ width: 'auto' }} />
              Available
            </label>

            <button className='btn-gold' type='submit' disabled={loading} style={{ width: '100%', padding: '12px' }}>
              {loading ? 'Saving...' : editId ? 'Update Item' : 'Add Item'}
            </button>
          </form>
        </div>
      )}

      {/* ── Items Table ── */}
      <div className='card' style={{ padding: 0, overflow: 'hidden' }}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              <th style={styles.th}>Item</th>
              <th style={styles.th}>Category</th>
              <th style={styles.th}>Price</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  No items yet. Add one above.
                </td>
              </tr>
            ) : items.map(item => (
              <tr key={item.id} style={styles.tr}>
                <td style={styles.td}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {item.image_url && (
                      <img
                        src={`http://localhost:5000/${item.image_url}`}
                        alt={item.name}
                        style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover' }}
                      />
                    )}
                    <strong style={{ color: 'var(--text-primary)' }}>{item.name}</strong>
                  </div>
                </td>
                <td style={styles.td}>{item.category_name}</td>
                <td style={styles.td}><span className='gold-text'>{item.price} ETB</span></td>
                <td style={styles.td}>
                  <span style={{ color: item.is_available ? '#4ade80' : '#f87171', fontSize: '0.85rem' }}>
                    {item.is_available ? 'Available' : 'Unavailable'}
                  </span>
                </td>
                <td style={styles.td}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button className='btn-outline' onClick={() => handleEdit(item)} style={{ padding: '6px 14px', fontSize: '0.85rem' }}>Edit</button>
                    <button onClick={() => handleDelete(item.id)} style={styles.deleteBtn}>Delete</button>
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
  title: { fontSize: '2rem', fontWeight: '700', marginBottom: '28px' },
  sectionTitle: { fontSize: '1.1rem', fontWeight: '700', marginBottom: '16px' },
  msg: { color: 'var(--gold)', marginBottom: '16px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  catForm: { display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '16px' },
  catList: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  catTag: { background: 'var(--bg-surface)', border: '1px solid var(--gold-border)', color: 'var(--gold)', padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { color: 'var(--text-muted)', fontSize: '0.9rem' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' },
  th: { padding: '14px 16px', textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '600' },
  tr: { borderBottom: '1px solid var(--border)' },
  td: { padding: '14px 16px', color: 'var(--text-muted)', fontSize: '0.9rem' },
  deleteBtn: { background: 'rgba(248,113,113,0.1)', border: '1px solid #f87171', color: '#f87171', padding: '6px 14px', borderRadius: '6px', fontSize: '0.85rem', cursor: 'pointer' }
};