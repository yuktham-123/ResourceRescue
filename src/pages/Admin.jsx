
import React, { useEffect, useState } from 'react';
import PageTitle from '../components/PageTitle';

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const response = await fetch('http://https://resourcerescue-o8dz.onrender.com/api/dashboard/admin', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message);

        setStats(data.stats);
      } catch (err) {
        setError(err.message || 'Unable to load admin statistics');
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  return (
    <div className="page-container">
      <PageTitle title="Admin Control Panel" subtitle="Manage and monitor ResourceRescue" />

      {loading && <p>Loading...</p>}
      {error && <p className="error-message">{error}</p>}

      {stats && (
        <div className="stats-row">
          <div className="stat-card">
            <h4>Total Users</h4>
            <p>{stats.totalUsers}</p>
          </div>
          <div className="stat-card">
            <h4>Total Resources</h4>
            <p>{stats.totalResources}</p>
          </div>
          <div className="stat-card">
            <h4>Pending Requests</h4>
            <p>{stats.pendingRequests}</p>
          </div>
          <div className="stat-card">
            <h4>Flagged Items</h4>
            <p>{stats.flaggedItems}</p>
          </div>
        </div>
      )}
    </div>
  );
}
