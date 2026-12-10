import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const API = 'https://resourcerescue-o8dz.onrender.com';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem('token');
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')); }
    catch { return null; }
  });
  const isLoggedIn = Boolean(token);

  useEffect(() => {
    let active = true;
    const refreshUser = async () => {
      if (!token) {
        setUser(null);
        return;
      }
      try {
        const response = await fetch(`${API}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        if (!response.ok || !data.user) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          if (active) setUser(null);
          return;
        }
        localStorage.setItem('user', JSON.stringify(data.user));
        if (active) setUser(data.user);
      } catch (error) {
        console.error('Unable to refresh account details:', error);
      }
    };
    refreshUser();
    return () => { active = false; };
  }, [token, location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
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
        {isLoggedIn && <>
          <Link to="/add-resource">Add Resource</Link>
          <Link to="/requests">Requests</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/impact">Impact</Link>
        </>}
        {isLoggedIn && user?.role === 'admin' && <Link to="/admin">Admin</Link>}
        {!isLoggedIn ? <>
          <Link to="/login" className="btn-secondary">Login</Link>
          <Link to="/register" className="btn-primary">Register</Link>
        </> : <>
          <span className="nav-user">Hi, {user?.fullName || 'User'}</span>
          <button type="button" className="btn-secondary" onClick={handleLogout}>Logout</button>
        </>}
      </div>
    </nav>
  );
}
