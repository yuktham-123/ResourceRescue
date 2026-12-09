
import React from 'react';
import { useNavigate } from 'react-router-dom';

const categoryImages = {
  'Food & Agriculture':
    'https://images.unsplash.com/photo-1542838132-92c53300491e?w=700',
  Furniture:
    'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700',
  Electronics:
    'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=700',
  Clothing:
    'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=700',
  Other:
    'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=700'
};

export default function ResourceCard({ resource }) {
  const navigate = useNavigate();

  const category = resource.category || 'Other';

  const fallbackImage =
    categoryImages[category] || categoryImages.Other;

  const imageUrl = resource.image || fallbackImage;

  return (
    <div className="resource-card">
      <img
        src={imageUrl}
        alt={`${resource.title || category} - ${category}`}
        className="card-image"
        onError={(e) => {
          if (e.currentTarget.src !== fallbackImage) {
            e.currentTarget.src = fallbackImage;
          } else {
            e.currentTarget.style.display = 'none';
          }
        }}
      />

      <div className="card-content">
        <span
          className={`status-badge ${(resource.status || 'Available').toLowerCase()}`}
        >
          {resource.status || 'Available'}
        </span>

        <h3>{resource.title}</h3>

        <p className="category">{category}</p>

        <p className="details">
          <strong>Quantity:</strong> {resource.quantity}
        </p>

        <p className="details">
          <strong>Location:</strong> {resource.location}
        </p>

        <p className="details">
          <strong>Donated by:</strong> {resource.donor || 'Community Donor'}
        </p>

        <button
          type="button"
          onClick={() =>
            navigate(`/resource/${resource._id || resource.id}`)
          }
          className="btn-primary"
        >
          View Details
        </button>
      </div>
    </div>
  );
}
