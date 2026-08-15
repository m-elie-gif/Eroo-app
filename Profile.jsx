import React, { useState } from 'react';
import API from '../api';

export default function Profile({ user, onBack }) {
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio || '');

  const save = async () => {
    await API.put('/users/me', { name, bio });
    alert('Profile updated');
  };

  return (
    <div style={{ padding: '2rem', background: '#0b141a', color: 'white', height: '100%', overflowY: 'auto' }}>
      <button onClick={onBack} style={{ background: 'transparent', border: 'none', color: 'white', fontSize: '1.2rem', cursor: 'pointer' }}>← Back</button>
      <h2>Profile</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '400px', marginTop: '2rem' }}>
        <div>
          <label>Name</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)}
            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: 'none', background: '#2a3942', color: 'white' }} />
        </div>
        <div>
          <label>Bio</label>
          <textarea value={bio} onChange={e => setBio(e.target.value)}
            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: 'none', background: '#2a3942', color: 'white', resize: 'vertical' }} />
        </div>
        <button onClick={save} style={{ background: '#25d366', border: 'none', borderRadius: '20px', padding: '12px', color: 'white', fontWeight: 'bold', cursor: 'pointer' }}>Save</button>
      </div>
    </div>
  );
}