
import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function ResourceCard({ resource }) {
  const navigate = useNavigate();

  const imageUrl =
    resource.image ||
    'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500';

  return (
    <div className="resource-card">

      <img
        src={imageUrl}
        alt={resource.title || 'Resource'}
        className="card-image"
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src =
            'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500';
        }}
      />

      <div className="card-content">

        <span
          className={`status-badge ${(resource.status || 'Available').toLowerCase()}`}
        >
          {resource.status || 'Available'}
        </span>

        <h3>{resource.title}</h3>

        <p className="category">
          {resource.category}
        </p>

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
          onClick={() => navigate(`/resource/${resource.id}`)}
          className="btn-primary"
        >
          View Details
        </button>

      </div>
    </div>
  );
}
