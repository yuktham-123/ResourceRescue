
import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children }) {
  const [authenticated, setAuthenticated] = useState(null);

  useEffect(() => {
    const verifyUser = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        setAuthenticated(false);
        return;
      }

      try {
        const response = await fetch(
          'http://https://resourcerescue-o8dz.onrender.com/api/auth/me',
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (!response.ok) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setAuthenticated(false);
          return;
        }

        const data = await response.json();

        if (data.user) {
          localStorage.setItem('user', JSON.stringify(data.user));
          setAuthenticated(true);
        } else {
          setAuthenticated(false);
        }
      } catch (error) {
        console.error('Authentication error:', error);
        setAuthenticated(false);
      }
    };

    verifyUser();
  }, []);

  if (authenticated === null) {
    return <p style={{ textAlign: 'center' }}>Verifying login...</p>;
  }

  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
