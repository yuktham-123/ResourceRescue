import React, { useState } from 'react';
import PageTitle from '../components/PageTitle';

export default function AddResource() {
  const [formData, setFormData] = useState({
    title: '',
    category: 'Food & Agriculture',
    quantity: '',
    location: '',
    description: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    const token = localStorage.getItem('token');

    if (!token) {
      setError('Please log in before posting a resource.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        'http://https://resourcerescue-o8dz.onrender.com/api/resources',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(formData)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to post resource');
      }

      setSuccess('Resource listed successfully! It is now available for receivers.');

      setFormData({
        title: '',
        category: 'Food & Agriculture',
        quantity: '',
        location: '',
        description: ''
      });

    } catch (err) {
      setError(err.message || 'Unable to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <PageTitle
        title="List a New Resource"
        subtitle="Share surplus items with those in need"
      />

      <form className="form-card" onSubmit={handleSubmit}>

        <label>Resource Title</label>
        <input
          type="text"
          name="title"
          placeholder="Example: Fresh vegetables"
          value={formData.title}
          onChange={handleChange}
          required
        />

        <label>Category</label>
        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          required
        >
          <option value="Food & Agriculture">Food & Agriculture</option>
          <option value="Furniture">Furniture</option>
          <option value="Electronics">Electronics</option>
          <option value="Clothing">Clothing</option>
          <option value="Other">Other</option>
        </select>

        <label>Quantity / Amount</label>
        <input
          type="text"
          name="quantity"
          placeholder="Example: 10 kg"
          value={formData.quantity}
          onChange={handleChange}
          required
        />

        <label>Pickup Location</label>
        <input
          type="text"
          name="location"
          placeholder="Enter pickup location"
          value={formData.location}
          onChange={handleChange}
          required
        />

        <label>Description</label>
        <textarea
          name="description"
          rows="4"
          placeholder="Describe the resource and its condition..."
          value={formData.description}
          onChange={handleChange}
        />

        {error && (
          <p style={{ color: 'red' }}>{error}</p>
        )}

        {success && (
          <p style={{ color: 'green' }}>{success}</p>
        )}

        <button
          type="submit"
          className="btn-primary"
          disabled={loading}
        >
          {loading ? 'Posting Resource...' : 'Post Listing'}
        </button>

      </form>
    </div>
  );
}
