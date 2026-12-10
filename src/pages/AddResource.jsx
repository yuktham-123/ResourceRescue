import React, { useEffect, useState } from 'react';
import PageTitle from '../components/PageTitle';

const API = 'https://resourcerescue-o8dz.onrender.com';

export default function AddResource() {
  const [formData, setFormData] = useState({
    title: '', category: 'Food & Agriculture', quantity: '',
    location: '', description: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!imageFile) { setPreview(''); return; }
    const url = URL.createObjectURL(imageFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const token = localStorage.getItem('token');
    if (!token) { setError('Please log in before posting a resource.'); return; }

    const body = new FormData();
    Object.entries(formData).forEach(([key, value]) => body.append(key, value));
    if (imageFile) body.append('image', imageFile);

    setLoading(true);
    try {
      const response = await fetch(`${API}/api/resources`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to post resource');

      setSuccess('Resource listed successfully! Your image is saved with the listing.');
      setFormData({ title: '', category: 'Food & Agriculture', quantity: '', location: '', description: '' });
      setImageFile(null);
    } catch (err) {
      setError(err.message || 'Unable to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <PageTitle title="List a New Resource" subtitle="Share surplus items with those in need" />
      <form className="form-card" onSubmit={handleSubmit}>
        <label>Resource Title</label>
        <input name="title" placeholder="Example: Fresh vegetables" value={formData.title} onChange={handleChange} required />

        <label>Category</label>
        <select name="category" value={formData.category} onChange={handleChange} required>
          <option value="Food & Agriculture">Food & Agriculture</option>
          <option value="Furniture">Furniture</option>
          <option value="Electronics">Electronics</option>
          <option value="Clothing">Clothing</option>
          <option value="Other">Other</option>
        </select>

        <label>Quantity / Amount</label>
        <input name="quantity" placeholder="Example: 10 kg" value={formData.quantity} onChange={handleChange} required />

        <label>Pickup Location</label>
        <input name="location" placeholder="Enter pickup location" value={formData.location} onChange={handleChange} required />

        <label>Description</label>
        <textarea name="description" rows="4" placeholder="Describe the resource and its condition..." value={formData.description} onChange={handleChange} />

        <label>Resource Image (optional, JPG/PNG/WEBP/GIF, max 5 MB)</label>
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={e => {
          const file = e.target.files?.[0] || null;
          if (file && file.size > 5 * 1024 * 1024) {
            setError('Image must be 5 MB or smaller.');
            e.target.value = '';
            setImageFile(null);
            return;
          }
          setError('');
          setImageFile(file);
        }} />
        {preview && <div style={{ margin: '12px 0' }}>
          <img src={preview} alt="Selected resource preview" style={{ width: '100%', maxWidth: '360px', maxHeight: '240px', objectFit: 'cover', borderRadius: '12px' }} />
        </div>}

        {error && <p style={{ color: 'red' }}>{error}</p>}
        {success && <p style={{ color: 'green' }}>{success}</p>}
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Posting Resource...' : 'Post Listing'}
        </button>
      </form>
    </div>
  );
}
