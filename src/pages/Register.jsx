
import React, { useState } from 'react';
import PageTitle from '../components/PageTitle';

export default function Register() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('donor');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password.length < 6) {
      setError('Password must contain at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        'http://https://resourcerescue-o8dz.onrender.com/api/auth/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            fullName,
            email,
            password,
            role
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      setSuccess('Account created successfully! You can now log in.');

      setFullName('');
      setEmail('');
      setPassword('');
      setRole('donor');

    } catch (err) {
      setError(err.message || 'Unable to connect to server');
      console.error('Registration error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <PageTitle
        title="Join ResourceRescue"
        subtitle="Create an account to donate or claim items"
      />

      <form
        className="form-card small-form"
        onSubmit={handleRegister}
      >
        <label>Full Name</label>
        <input
          type="text"
          placeholder="John Doe"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />

        <label>Email</label>
        <input
          type="email"
          placeholder="user@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={6}
          required
        />

        <label>Select Account Type</label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          required
        >
          <option value="donor">Donor</option>
          <option value="receiver">Receiver</option>
          <option value="volunteer">Volunteer</option>
          <option value="ngo">NGO</option>
        </select>

        {error && (
          <p style={{ color: 'red' }}>{error}</p>
        )}

        {success && (
          <p style={{ color: 'green' }}>{success}</p>
        )}

        <button
          type="submit"
          className="btn-primary"
          disabled={loading}
        >
          {loading ? 'Creating Account...' : 'Register'}
        </button>
      </form>
    </div>
  );
}
