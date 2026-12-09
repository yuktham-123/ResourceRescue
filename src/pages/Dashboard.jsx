
import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import PageTitle from '../components/PageTitle';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const response = await fetch('http://https://resourcerescue-o8dz.onrender.com/api/dashboard/stats', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message);

        setStats(data.stats);
      } catch (err) {
        setError(err.message || 'Unable to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-content">
        <PageTitle title="User Dashboard" subtitle="Overview of your activities and listings" />

        {loading && <p>Loading dashboard...</p>}
        {error && <p className="error-message">{error}</p>}

        {stats && (
          <div className="stats-row">
            <div className="stat-card">
              <h4>Active Listings</h4>
              <p>{stats.activeListings}</p>
            </div>
            <div className="stat-card">
              <h4>Claim Requests</h4>
              <p>{stats.claimRequests}</p>
            </div>
            <div className="stat-card">
              <h4>Saved Items</h4>
              <p>{stats.savedItems}</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
