
import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import PageTitle from '../components/PageTitle';

export default function Requests() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const resourceId = searchParams.get('resourceId');

  const [requests, setRequests] = useState([]);
  const [resource, setResource] = useState(null);
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionId, setActionId] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [refresh, setRefresh] = useState(0);

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem('user'));
  } catch {
    user = null;
  }

  const role = user?.role || 'user';
  const token = localStorage.getItem('token');

  // Fetch requests
  useEffect(() => {
    const fetchRequests = async () => {
      setLoading(true);
      setError('');

      try {
        if (!token) {
          throw new Error('Please log in to view requests.');
        }

        const response = await fetch(
          'http://https://resourcerescue-o8dz.onrender.com/api/requests',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to fetch requests');
        }

        setRequests(data.requests || []);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, [token, refresh]);

  // Fetch selected resource for receiver
  useEffect(() => {
    if (!resourceId) {
      setResource(null);
      return;
    }

    const fetchResource = async () => {
      try {
        const response = await fetch(
          `http://https://resourcerescue-o8dz.onrender.com/api/resources/${resourceId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Resource not found');
        }

        setResource(data.resource);

      } catch (err) {
        setError(err.message);
      }
    };

    fetchResource();
  }, [resourceId]);

  // Submit request
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (!token) {
      setError('Please log in first.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        'http://https://resourcerescue-o8dz.onrender.com/api/requests',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            resourceId,
            notes
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Request submission failed');
      }

      setSuccess('Your resource request has been submitted successfully!');
      setNotes('');
      setRefresh(prev => prev + 1);

    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Approve, decline or complete request
  const handleStatusChange = async (id, status) => {
    setError('');
    setSuccess('');
    setActionId(id);

    try {
      const response = await fetch(
        `http://https://resourcerescue-o8dz.onrender.com/api/requests/${id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update request');
      }

      setSuccess(`Request ${status.toLowerCase()} successfully.`);
      setRefresh(prev => prev + 1);

    } catch (err) {
      setError(err.message);
    } finally {
      setActionId(null);
    }
  };

  const canManage = ['donor', 'ngo', 'admin'].includes(role);

  return (
    <div className="page-container">

      <PageTitle
        title="Resource Requests"
        subtitle="Submit and manage resource claim requests"
      />

      {error && (
        <p style={{ color: 'red' }}>{error}</p>
      )}

      {success && (
        <p style={{ color: 'green' }}>{success}</p>
      )}

      {/* Receiver request form */}
      {role === 'receiver' && resourceId && (
        <form
          className="form-card"
          onSubmit={handleSubmit}
        >
          <h3>Request This Resource</h3>

          {resource && (
            <p>
              <strong>Resource:</strong> {resource.title}
            </p>
          )}

          <label>Additional Notes</label>

          <textarea
            rows="4"
            placeholder="Explain why you need this resource..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <button
            type="submit"
            className="btn-primary"
            disabled={submitting || !resource || resource.status !== 'Available'}
          >
            {submitting ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>
      )}

      {role === 'receiver' && !resourceId && (
        <p>
          To request a resource, first visit Search Resources and select an item.
          <button
            type="button"
            className="btn-primary"
            onClick={() => navigate('/search')}
          >
            Browse Resources
          </button>
        </p>
      )}

      {/* Request table */}
      <h3>Request History</h3>

      {loading ? (
        <p>Loading requests...</p>
      ) : requests.length === 0 ? (
        <p>No requests found yet.</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Resource</th>
                <th>Requested By</th>
                <th>Date</th>
                <th>Notes</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {requests.map(req => (
                <tr key={req.id}>
                  <td>{req.resourceTitle}</td>

                  <td>
                    {req.requestedBy ||
                      req.requesterId?.fullName ||
                      'Unknown'}
                  </td>

                  <td>{req.requestDate}</td>

                  <td>{req.notes || '-'}</td>

                  <td>
                    <span
                      className={`status-badge ${req.status.toLowerCase()}`}
                    >
                      {req.status}
                    </span>
                  </td>

                  <td>
                    {canManage && req.status === 'Pending' && (
                      <>
                        <button
                          type="button"
                          className="btn-sm"
                          disabled={actionId === req.id}
                          onClick={() =>
                            handleStatusChange(req.id, 'Approved')
                          }
                        >
                          Approve
                        </button>

                        <button
                          type="button"
                          className="btn-sm danger"
                          disabled={actionId === req.id}
                          onClick={() =>
                            handleStatusChange(req.id, 'Declined')
                          }
                        >
                          Decline
                        </button>
                      </>
                    )}

                    {canManage && req.status === 'Approved' && (
                      <button
                        type="button"
                        className="btn-sm"
                        disabled={actionId === req.id}
                        onClick={() =>
                          handleStatusChange(req.id, 'Completed')
                        }
                      >
                        Mark Completed
                      </button>
                    )}

                    {(!canManage ||
                      !['Pending', 'Approved'].includes(req.status)) && (
                      <span>-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}
