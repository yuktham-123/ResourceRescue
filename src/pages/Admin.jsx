import React, { useCallback, useEffect, useMemo, useState } from 'react';
import PageTitle from '../components/PageTitle';

const API = 'https://resourcerescue-o8dz.onrender.com';
const ROLES = ['user', 'donor', 'receiver', 'volunteer', 'ngo', 'admin'];
const RESOURCE_STATUSES = ['Available', 'Pending', 'Claimed', 'Completed', 'Unavailable'];

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [resources, setResources] = useState([]);
  const [logs, setLogs] = useState([]);
  const [requests, setRequests] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');

  const token = localStorage.getItem('token');
  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [meResponse, overviewResponse, requestsResponse] = await Promise.all([
        fetch(`${API}/api/auth/me`, { headers }),
        fetch(`${API}/api/admin/overview`, { headers }),
        fetch(`${API}/api/requests`, { headers })
      ]);
      const [meData, overviewData, requestsData] = await Promise.all([
        meResponse.json(), overviewResponse.json(), requestsResponse.json()
      ]);
      if (!meResponse.ok) throw new Error(meData.message || 'Please log in again');
      if (!overviewResponse.ok) throw new Error(overviewData.message || 'Admin access required');
      if (!requestsResponse.ok) throw new Error(requestsData.message || 'Unable to load requests');
      if (meData.user?.role !== 'admin') throw new Error('This page is available to admin accounts only.');
      setCurrentUser(meData.user);
      localStorage.setItem('user', JSON.stringify(meData.user));
      setStats(overviewData.stats);
      setUsers(overviewData.users || []);
      setResources(overviewData.resources || []);
      setLogs(overviewData.logs || []);
      setRequests(requestsData.requests || []);
    } catch (err) {
      setError(err.message || 'Unable to load admin dashboard');
    } finally {
      setLoading(false);
    }
  }, [headers]);

  useEffect(() => { loadAdminData(); }, [loadAdminData]);

  const updateUserRole = async (user, role) => {
    if (user._id === currentUser?.id || role === user.role) return;
    setBusyId(user._id);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`${API}/api/admin/users/${user._id}/role`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ role })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to update role');
      setNotice(`${user.fullName}'s role changed to ${role}.`);
      await loadAdminData();
    } catch (err) { setError(err.message); }
    finally { setBusyId(''); }
  };

  const toggleUserStatus = async (user) => {
    if (user._id === currentUser?.id) return;
    const next = user.isActive === false;
    setBusyId(user._id);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`${API}/api/admin/users/${user._id}/status`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: next })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to update account');
      setNotice(data.message);
      await loadAdminData();
    } catch (err) { setError(err.message); }
    finally { setBusyId(''); }
  };

  const updateResourceStatus = async (resource, status) => {
    if (resource.status === status) return;
    setBusyId(resource._id);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`${API}/api/admin/resources/${resource._id}/status`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to update resource');
      setNotice(`Resource status updated to ${status}.`);
      await loadAdminData();
    } catch (err) { setError(err.message); }
    finally { setBusyId(''); }
  };

  const updateRequestStatus = async (id, status) => {
    setBusyId(id);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`${API}/api/requests/${id}/status`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to update request');
      setNotice(data.message);
      await loadAdminData();
    } catch (err) { setError(err.message); }
    finally { setBusyId(''); }
  };

  const filteredUsers = users.filter(user =>
    `${user.fullName} ${user.email} ${user.role}`.toLowerCase().includes(search.toLowerCase())
  );

  const panelStyle = { background: '#fff', border: '1px solid #e1ebe2', borderRadius: 12, padding: 20, marginTop: 24, boxShadow: '0 4px 12px rgba(30,70,32,.05)' };
  const tableWrap = { overflowX: 'auto', width: '100%' };
  const controlStyle = { padding: '8px 10px', border: '1px solid #cbd5cb', borderRadius: 7, background: '#fff', color: '#1c2b1d' };

  return (
    <div className="page-container">
      <PageTitle title="Admin Control Center" subtitle="Manage platform users, resource listings, requests and accountability." />
      {error && <p role="alert" style={{ background: '#fff1f0', color: '#9b1c1c', padding: 12, borderRadius: 8, marginBottom: 12 }}>{error}</p>}
      {notice && <p role="status" style={{ background: '#e8f5e9', color: '#1e4620', padding: 12, borderRadius: 8, marginBottom: 12 }}>{notice}</p>}
      {loading && <p>Loading secure admin workspace…</p>}
      {!loading && !error && stats && <>
        <div className="stats-row">
          <div className="stat-card"><h4>Total Users</h4><p>{stats.totalUsers}</p></div>
          <div className="stat-card"><h4>Total Resources</h4><p>{stats.totalResources}</p></div>
          <div className="stat-card"><h4>Pending Requests</h4><p>{stats.pendingRequests}</p></div>
          <div className="stat-card"><h4>Completed Requests</h4><p>{stats.completedRequests}</p></div>
        </div>

        <section style={panelStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
            <div><h2>User Management</h2><p>Search accounts, assign roles and suspend or reactivate access.</p></div>
            <input aria-label="Search users" placeholder="Search name, email or role…" value={search} onChange={e => setSearch(e.target.value)} style={{ ...controlStyle, minWidth: 240 }} />
          </div>
          <div style={tableWrap}><table className="data-table">
            <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Account</th><th>Actions</th></tr></thead>
            <tbody>{filteredUsers.map(user => <tr key={user._id}>
              <td>{user.fullName}</td><td>{user.email}</td>
              <td><select aria-label={`Role for ${user.fullName}`} value={user.role} disabled={busyId === user._id || user._id === currentUser?.id} onChange={e => updateUserRole(user, e.target.value)} style={controlStyle}>
                {ROLES.map(role => <option key={role} value={role}>{role}</option>)}
              </select></td>
              <td><span className={`status-badge ${user.isActive === false ? 'claimed' : 'available'}`}>{user.isActive === false ? 'Inactive' : 'Active'}</span></td>
              <td><button type="button" className={user.isActive === false ? 'btn-sm' : 'btn-sm danger'} disabled={busyId === user._id || user._id === currentUser?.id} onClick={() => toggleUserStatus(user)}>{user.isActive === false ? 'Reactivate' : 'Deactivate'}</button></td>
            </tr>)}
            {filteredUsers.length === 0 && <tr><td colSpan="5">No matching users found.</td></tr>}</tbody>
          </table></div>
          <p style={{ fontSize: 13, marginTop: 10, color: '#64748b' }}>For security, you cannot change your own role or deactivate your own account. Role changes are recorded in the audit log.</p>
        </section>

        <section style={panelStyle}>
          <div style={{ marginBottom: 16 }}><h2>Resource Moderation</h2><p>Review listings and update their availability or moderation status.</p></div>
          <div style={tableWrap}><table className="data-table">
            <thead><tr><th>Resource</th><th>Category</th><th>Donor</th><th>Location</th><th>Status</th></tr></thead>
            <tbody>{resources.map(resource => <tr key={resource._id}>
              <td>{resource.title}<br/><small>{resource.quantity}</small></td><td>{resource.category}</td><td>{resource.donor}</td><td>{resource.location}</td>
              <td><select aria-label={`Status for ${resource.title}`} value={resource.status} disabled={busyId === resource._id} onChange={e => updateResourceStatus(resource, e.target.value)} style={controlStyle}>
                {RESOURCE_STATUSES.map(status => <option key={status} value={status}>{status}</option>)}
              </select></td>
            </tr>)}
            {resources.length === 0 && <tr><td colSpan="5">No resources have been listed yet.</td></tr>}</tbody>
          </table></div>
        </section>

        <section style={panelStyle}>
          <div style={{ marginBottom: 16 }}><h2>Request Management</h2><p>Review incoming requests and track fulfilment.</p></div>
          <div style={tableWrap}><table className="data-table">
            <thead><tr><th>Resource</th><th>Requested By</th><th>Email</th><th>Date</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>{requests.map(request => <tr key={request.id}>
              <td>{request.resourceTitle || request.resource?.title || 'Deleted resource'}</td>
              <td>{request.requesterId?.fullName || request.requestedBy || 'Unknown'}</td>
              <td>{request.requesterId?.email || '-'}</td>
              <td>{request.requestDate || '-'}</td>
              <td>{request.status}</td>
              <td>{request.status === 'Pending' ? <><button className="btn-sm" disabled={busyId === request.id} onClick={() => updateRequestStatus(request.id, 'Approved')}>Accept</button>{' '}<button className="btn-sm danger" disabled={busyId === request.id} onClick={() => updateRequestStatus(request.id, 'Declined')}>Reject</button></> : request.status === 'Approved' ? <button className="btn-sm" disabled={busyId === request.id} onClick={() => updateRequestStatus(request.id, 'Completed')}>Complete</button> : '—'}</td>
            </tr>)}
            {requests.length === 0 && <tr><td colSpan="6">No requests have been submitted yet.</td></tr>}</tbody>
          </table></div>
        </section>

        <section style={panelStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div><h2>Admin Audit Log</h2><p>Recent administrative actions for accountability.</p></div>
            <button type="button" className="btn-secondary" onClick={loadAdminData} disabled={loading}>Refresh</button>
          </div>
          <div style={tableWrap}><table className="data-table">
            <thead><tr><th>Time</th><th>Admin</th><th>Action</th><th>Target</th><th>Details</th></tr></thead>
            <tbody>{logs.map(log => <tr key={log._id}>
              <td>{new Date(log.createdAt).toLocaleString()}</td><td>{log.adminName}</td><td>{log.action}</td><td>{log.targetType} · {log.targetId}</td><td>{log.details?.email || log.details?.title || log.details?.to || '—'}</td>
            </tr>)}
            {logs.length === 0 && <tr><td colSpan="5">No admin actions recorded yet.</td></tr>}</tbody>
          </table></div>
        </section>
      </>}
    </div>
  );
}
