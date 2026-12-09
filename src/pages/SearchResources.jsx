
import React, { useEffect, useState } from 'react';
import ResourceCard from '../components/ResourceCard';
import PageTitle from '../components/PageTitle';
import { mockResources } from '../data';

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
        const response = await fetch(
          'https://resourcerescue-o8dz.onrender.com/api/resources'
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to fetch resources');
        }

        const databaseResources = data.resources || [];

        // Use original sample resources if MongoDB is empty.
        setResources(
          databaseResources.length > 0
            ? databaseResources
            : mockResources
        );

      } catch (err) {
  console.error('Backend connection failed:', err);

  setResources(mockResources);
  setError('');
} finally {
  setLoading(false);
}
    };

    fetchResources();
  }, []);

  const filteredResources = resources.filter((res) => {
    const matchesCategory =
      category === 'All' || res.category === category;

    const term = searchTerm.toLowerCase().trim();

    const matchesSearch =
      !term ||
      [res.title, res.description, res.location, res.category]
        .some(value => (value || '').toLowerCase().includes(term));

    return matchesCategory && matchesSearch;
  });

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

      {loading && <p>Loading available resources...</p>}

      {error && (
        <p style={{ color: 'red' }}>{error}</p>
      )}

      {!loading && !error && filteredResources.length === 0 && (
        <p>No available resources found. Try another search.</p>
      )}

      {!loading && !error && filteredResources.length > 0 && (
        <>
          <p>{filteredResources.length} resource(s) available</p>

          <div className="resource-grid">
            {filteredResources.map((res) => (
              <ResourceCard
                key={res._id || res.id}
                resource={res}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
