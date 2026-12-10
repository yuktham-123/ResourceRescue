import React, { useCallback, useEffect, useState } from 'react';
import PageTitle from '../components/PageTitle';

const API = 'https://resourcerescue-o8dz.onrender.com';

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState('');

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    const token = localStorage.getItem('token');
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [statsResponse, requestsResponse] = await Promise.all([
        fetch(`${API}/api/dashboard/admin`, { headers }),
        fetch(`${API}/api/requests`, { headers })
      ]);
      const [statsData, requestsData] = await Promise.all([statsResponse.json(), requestsResponse.json()]);
      if (!statsResponse.ok) throw new Error(statsData.message || 'Unable to load admin statistics');
      if (!requestsResponse.ok) throw new Error(requestsData.message || 'Unable to load resource requests');
      setStats(statsData.stats);
      setRequests(requestsData.requests || []);
    } catch (err) {
      setError(err.message || 'Unable to load admin panel');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAdminData(); }, [loadAdminData]);

  const updateStatus = async (id, status) => {
    setError('');
    setActionId(id);
    try {
      const response = await fetch(`${API}/api/requests/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to update request');
      await loadAdminData();
    } catch (err) {
      setError(err.message || 'Unable to update request');
    } finally {
      setActionId('');
    }
  };

  return (
    <div className="page-container">
      <PageTitle title="Admin Control Panel" subtitle="Manage users, resources and incoming requests" />
      {error && <p className="error-message">{error}</p>}
      {loading && <p>Loading admin panel...</p>}

      {stats && <div className="stats-row">
        <div className="stat-card"><h4>Total Users</h4><p>{stats.totalUsers}</p></div>
        <div className="stat-card"><h4>Total Resources</h4><p>{stats.totalResources}</p></div>
        <div className="stat-card"><h4>Pending Requests</h4><p>{stats.pendingRequests}</p></div>
        <div className="stat-card"><h4>Flagged Items</h4><p>{stats.flaggedItems}</p></div>
      </div>}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginTop: '28px' }}>
        <h3>Incoming Resource Requests</h3>
        <button type="button" className="btn-secondary" onClick={loadAdminData} disabled={loading}>Refresh</button>
      </div>

      {!loading && requests.length === 0 && <p>No resource requests have been submitted yet.</p>}
      {requests.length > 0 && <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead><tr>
            <th>Resource</th><th>Requested By</th><th>Requester Email</th><th>Date</th><th>Notes</th><th>Status</th><th>Action</th>
          </tr></thead>
          <tbody>{requests.map(request => <tr key={request.id}>
            <td>{request.resourceTitle || request.resource?.title || 'Deleted resource'}</td>
            <td>{request.requesterId?.fullName || request.requestedBy || 'Unknown'}</td>
            <td>{request.requesterId?.email || '-'}</td>
            <td>{request.requestDate || (request.createdAt ? new Date(request.createdAt).toLocaleDateString() : '-')}</td>
            <td>{request.notes || '-'}</td>
            <td><span className={`status-badge ${(request.status || 'Pending').toLowerCase()}`}>{request.status}</span></td>
            <td>
              {request.status === 'Pending' ? <>
                <button type="button" className="btn-sm" disabled={actionId === request.id} onClick={() => updateStatus(request.id, 'Approved')}>Accept</button>{' '}
                <button type="button" className="btn-sm danger" disabled={actionId === request.id} onClick={() => updateStatus(request.id, 'Declined')}>Reject</button>
              </> : request.status === 'Approved' ?
                <button type="button" className="btn-sm" disabled={actionId === request.id} onClick={() => updateStatus(request.id, 'Completed')}>Mark Completed</button> : '-'}
            </td>
          </tr>)}</tbody>
        </table>
      </div>}
    </div>
  );
}
