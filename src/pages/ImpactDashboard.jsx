
import React, { useEffect, useState } from 'react';
import PageTitle from '../components/PageTitle';

export default function ImpactDashboard() {
  const [impact, setImpact] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadImpact = async () => {
      try {
        const response = await fetch('http://https://resourcerescue-o8dz.onrender.com/api/dashboard/impact');
        const data = await response.json();

        if (!response.ok) throw new Error(data.message);

        setImpact(data.impact);
      } catch (err) {
        setError(err.message || 'Unable to load impact statistics');
      } finally {
        setLoading(false);
      }
    };

    loadImpact();
  }, []);

  return (
    <div className="page-container">
      <PageTitle title="Environmental Impact" subtitle="Measure the difference made through resource sharing" />

      {loading && <p>Calculating impact...</p>}
      {error && <p className="error-message">{error}</p>}

      {impact && (
        <div className="stats-row">
          <div className="stat-card highlight">
            <h3>{impact.wasteDivertedKg} kg</h3>
            <p>Estimated Waste Diverted</p>
          </div>
          <div className="stat-card highlight">
            <h3>{impact.itemsShared}</h3>
            <p>Completed Donations</p>
          </div>
          <div className="stat-card highlight">
            <h3>{impact.co2SavedKg} kg</h3>
            <p>Estimated CO₂ Saved</p>
          </div>
        </div>
      )}
    </div>
  );
}
