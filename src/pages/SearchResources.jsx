
import React, { useEffect, useState } from 'react';
import ResourceCard from '../components/ResourceCard';
import PageTitle from '../components/PageTitle';

export default function SearchResources() {
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('All');
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchResources = async () => {
      setLoading(true);
      setError('');

      try {
        const params = new URLSearchParams();

        if (searchTerm.trim()) {
          params.append('search', searchTerm.trim());
        }

        if (category !== 'All') {
          params.append('category', category);
        }

        params.append('status', 'Available');

        const response = await fetch(
          `http://https://resourcerescue-o8dz.onrender.com/api/resources?${params.toString()}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to fetch resources');
        }

        setResources(data.resources || []);

      } catch (err) {
        setError(err.message || 'Unable to connect to server');
      } finally {
        setLoading(false);
      }
    };

    fetchResources();
  }, [searchTerm, category]);

  return (
    <div className="page-container">
      <PageTitle
        title="Find Surplus Resources"
        subtitle="Discover items available near you"
      />

      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search by name, description or location..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="All">All Categories</option>
          <option value="Food & Agriculture">Food & Agriculture</option>
          <option value="Furniture">Furniture</option>
          <option value="Electronics">Electronics</option>
          <option value="Clothing">Clothing</option>
          <option value="Other">Other</option>
        </select>
      </div>

      {loading && (
        <p>Loading available resources...</p>
      )}

      {error && (
        <p style={{ color: 'red' }}>{error}</p>
      )}

      {!loading && !error && resources.length === 0 && (
        <p>No available resources found. Try another search.</p>
      )}

      {!loading && !error && resources.length > 0 && (
        <>
          <p>
            {resources.length} resource(s) available
          </p>

          <div className="resource-grid">
            {resources.map(res => (
              <ResourceCard
                key={res.id}
                resource={res}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
