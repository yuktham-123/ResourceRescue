
import React, { useEffect, useState } from 'react';
import PageTitle from '../components/PageTitle';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const token = localStorage.getItem('token');

        const response = await fetch('http://https://resourcerescue-o8dz.onrender.com/api/transactions', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load transactions');
        }

        setTransactions(data.transactions || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  return (
    <div className="page-container">
      <PageTitle
        title="Transaction History"
        subtitle="Track claimed and delivered resources"
      />

      {loading && <p>Loading transactions...</p>}
      {error && <p className="error-message">{error}</p>}

      {!loading && !error && transactions.length === 0 && (
        <p>No transactions found yet.</p>
      )}

      {!loading && transactions.length > 0 && (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>TX ID</th>
                <th>Resource</th>
                <th>Donor</th>
                <th>Recipient</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td>{transaction.id?.slice(-8)}</td>
                  <td>{transaction.resourceTitle}</td>
                  <td>{transaction.donor}</td>
                  <td>{transaction.recipient}</td>
                  <td>{transaction.date}</td>
                  <td>{transaction.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

