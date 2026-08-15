import React, { useState } from 'react';

export default function Settings({ user, onBack }) {
  const [darkMode, setDarkMode] = useState(true);

  return (
    <div style={{ padding: '2rem', background: '#0b141a', color: 'white', height: '100%', overflowY: 'auto' }}>
      <button onClick={onBack} style={{ background: 'transparent', border: 'none', color: 'white', fontSize: '1.2rem', cursor: 'pointer' }}>← Back</button>
      <h2>Settings</h2>
      <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '400px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Dark Mode</span>
          <button onClick={() => setDarkMode(!darkMode)} style={{ background: darkMode ? '#25d366' : '#667781', border: 'none', borderRadius: '20px', padding: '8px 16px', color: 'white', cursor: 'pointer' }}>
            {darkMode ? 'On' : 'Off'}
          </button>
        </div>
        <div><strong>Phone</strong> {user.phone}</div>
        <div><strong>Account Created</strong> {new Date(user.created_at).toLocaleDateString()}</div>
        <button style={{ background: '#ef4444', border: 'none', borderRadius: '20px', padding: '12px', color: 'white', fontWeight: 'bold', cursor: 'pointer' }}>Delete Account</button>
      </div>
    </div>
  );
}