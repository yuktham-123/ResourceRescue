
import React from 'react';
import { Link } from 'react-router-dom';

export default function Sidebar() {
  let user = null;

  try {
    user = JSON.parse(localStorage.getItem('user'));
  } catch {
    user = null;
  }

  const role = user?.role || 'user';

  const commonLinks = [
    { path: '/dashboard', label: 'Overview' }
  ];

  const roleLinks = {
    donor: [
      { path: '/add-resource', label: 'Post Resource' },
      { path: '/requests', label: 'Manage Requests' },
      { path: '/transactions', label: 'Transactions History' },
      { path: '/impact', label: 'Impact Metrics' }
    ],

    receiver: [
      { path: '/search', label: 'Search Resources' },
      { path: '/requests', label: 'My Requests' },
      { path: '/transactions', label: 'Transactions History' }
    ],

    volunteer: [
      { path: '/requests', label: 'Manage Requests' },
      { path: '/transactions', label: 'Transactions History' },
      { path: '/impact', label: 'Impact Metrics' }
    ],

    ngo: [
      { path: '/add-resource', label: 'Post Resource' },
      { path: '/search', label: 'Search Resources' },
      { path: '/requests', label: 'Manage Requests' },
      { path: '/transactions', label: 'Transactions History' },
      { path: '/impact', label: 'Impact Metrics' }
    ],

    admin: [
      { path: '/add-resource', label: 'Post Resource' },
      { path: '/search', label: 'Search Resources' },
      { path: '/requests', label: 'Manage Requests' },
      { path: '/transactions', label: 'Transactions History' },
      { path: '/impact', label: 'Impact Metrics' },
      { path: '/admin', label: 'Admin Panel' }
    ],

    user: [
      { path: '/search', label: 'Search Resources' }
    ]
  };

  const links = [
    ...commonLinks,
    ...(roleLinks[role] || roleLinks.user)
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-user">
        <h3>{user?.fullName || 'Welcome!'}</h3>
        <p>{role.toUpperCase()}</p>
      </div>

      <ul>
        {links.map((item) => (
          <li key={item.path}>
            <Link to={item.path}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
