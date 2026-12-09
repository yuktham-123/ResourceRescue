
import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const token = localStorage.getItem('token');

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem('user'));
  } catch {
    user = null;
  }

  const isLoggedIn = Boolean(token);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="nav-brand" onClick={() => navigate('/')}>
        🌱 ResourceRescue
      </div>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/search">Search Resources</Link>

        {isLoggedIn && (
          <>
            <Link to="/add-resource">Add Resource</Link>
            <Link to="/requests">Requests</Link>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/impact">Impact</Link>
          </>
        )}

        {isLoggedIn && user?.role === 'admin' && (
          <Link to="/admin">Admin</Link>
        )}

        {!isLoggedIn ? (
          <>
            <Link to="/login" className="btn-secondary">Login</Link>
            <Link to="/register" className="btn-primary">Register</Link>
          </>
        ) : (
          <>
            <span className="nav-user">
              Hi, {user?.fullName || 'User'}
            </span>

            <button
              type="button"
              className="btn-secondary"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
