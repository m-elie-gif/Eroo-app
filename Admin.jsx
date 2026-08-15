import React, { useState, useEffect } from 'react';
import API from '../api';

export default function Admin({ user }) {
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);

  useEffect(() => {
    API.get('/admin/stats').then(res => setStats(res.data));
    API.get('/admin/users').then(res => setUsers(res.data));
  }, []);

  return (
    <div style={{ padding: '2rem', background: '#0b141a', color: 'white', minHeight: '100vh' }}>
      <h1>Admin Dashboard</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', margin: '2rem 0' }}>
        <div style={{ background: '#1f2c33', padding: '16px', borderRadius: '12px' }}>Users: {stats.totalUsers}</div>
        <div style={{ background: '#1f2c33', padding: '16px', borderRadius: '12px' }}>Posts: {stats.totalPosts}</div>
        <div style={{ background: '#1f2c33', padding: '16px', borderRadius: '12px' }}>Groups: {stats.totalGroups}</div>
        <div style={{ background: '#1f2c33', padding: '16px', borderRadius: '12px' }}>Messages: {stats.totalMessages}</div>
      </div>
      <h2>Users</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {users.map(u => (
          <div key={u.id} style={{ background: '#1f2c33', padding: '12px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between' }}>
            <span>{u.name} ({u.phone})</span>
            <button onClick={() => API.delete(`/admin/users/${u.id}`).then(() => window.location.reload())}
              style={{ background: '#ef4444', border: 'none', borderRadius: '8px', padding: '4px 12px', color: 'white', cursor: 'pointer' }}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}