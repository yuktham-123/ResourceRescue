import { mockResources } from '../data';
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PageTitle from '../components/PageTitle';

export default function ResourceDetails() {
  const { id } = useParams();
  console.log('Resource ID from URL:', id);
  const navigate = useNavigate();

  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchResource = async () => {
      setLoading(true);
      setError('');
      const sampleResource = mockResources.find(
  item => String(item.id) === String(id)
);

if (sampleResource) {
  setResource(sampleResource);
  setLoading(false);
  return;
}

      try {
        const response = await fetch(
          `https://resourcerescue-o8dz.onrender.com/api/resources/${id}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Resource not found');
        }

        setResource(data.resource);

      } catch (err) {
        setError(err.message || 'Unable to load resource');
      } finally {
        setLoading(false);
      }
    };

    fetchResource();
  }, [id]);

  if (loading) {
    return (
      <div className="page-container">
        <p>Loading resource details...</p>
      </div>
    );
  }

  if (error || !resource) {
    return (
      <div className="page-container">
        <PageTitle title="Resource Not Found" />
        <p style={{ color: 'red' }}>
          {error || 'This resource does not exist.'}
        </p>
        <button
          className="btn-secondary"
          onClick={() => navigate('/search')}
        >
          Back to Search
        </button>
      </div>
    );
  }

  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const canRequest =
    user?.role === 'receiver' &&
    resource.status === 'Available';

  return (
    <div className="page-container">
      <PageTitle
        title={resource.title}
        subtitle={`Category: ${resource.category}`}
      />

      <div className="details-wrapper">
        <img
          src={resource.image}
          alt={resource.title}
          className="details-image"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.style.display = 'none';
          }}
        />

        <div className="details-info">

          <p>
            <strong>Quantity:</strong> {resource.quantity}
          </p>

          <p>
            <strong>Location:</strong> {resource.location}
          </p>

          <p>
            <strong>Donated By:</strong> {resource.donor}
          </p>

          <p>
            <strong>Status:</strong> {resource.status}
          </p>

          <p>
            <strong>Listed On:</strong>{' '}
            {new Date(resource.createdAt).toLocaleDateString()}
          </p>

          <p className="description">
            {resource.description || 'No additional description provided.'}
          </p>

          {canRequest && (
            <button
              className="btn-primary"
              onClick={() => navigate(`/requests?resourceId=${resource.id}`)}
            >
              Request Resource
            </button>
          )}

          {!localStorage.getItem('token') && (
            <button
              className="btn-primary"
              onClick={() => navigate('/login')}
            >
              Login to Request
            </button>
          )}

          <button
            className="btn-secondary"
            onClick={() => navigate(-1)}
            style={{ marginLeft: '10px' }}
          >
            Back
          </button>

        </div>
      </div>
    </div>
  );
}
