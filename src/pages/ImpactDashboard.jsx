
import React, { useEffect, useState } from 'react';
import PageTitle from '../components/PageTitle';

export default function ImpactDashboard() {
  const [stats, setStats] = useState({
    resources: 0,
    transactions: 0,
    completed: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadImpact = async () => {
      try {
        const token = localStorage.getItem('token');

        const headers = {
          Authorization: `Bearer ${token}`
        };

        const [resourceRes, transactionRes] = await Promise.all([
          fetch('http://localhost:5000/api/resources', { headers }),
          fetch('http://localhost:5000/api/transactions', { headers })
        ]);

        const resourceData = await resourceRes.json();
        const transactionData = await transactionRes.json();

        if (!resourceRes.ok || !transactionRes.ok) {
          throw new Error('Unable to load impact statistics');
        }

        const resources = resourceData.resources || [];
        const transactions = transactionData.transactions || [];

        setStats({
          resources: resources.length,
          transactions: transactions.length,
          completed: transactions.filter(
            tx => tx.status === 'Completed'
          ).length
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadImpact();
  }, []);

  return (
    <div className="page-container">
      <PageTitle
        title="Environmental Impact"
        subtitle="Measure the difference made through resource sharing"
      />

      {loading && <p>Calculating environmental impact...</p>}
      {error && <p className="error-message">{error}</p>}

      {!loading && !error && (
        <>
          <div className="stats-row">
            <div className="stat-card highlight">
              <h3>{stats.resources}</h3>
              <p>Resources Listed</p>
            </div>

            <div className="stat-card highlight">
              <h3>{stats.transactions}</h3>
              <p>Resources Shared</p>
            </div>

            <div className="stat-card highlight">
              <h3>{stats.completed}</h3>
              <p>Completed Donations</p>
            </div>
          </div>

          <p className="impact-note">
            Every successful donation helps reduce waste and supports
            communities in need.
          </p>
        </>
      )}
    </div>
  );
}
