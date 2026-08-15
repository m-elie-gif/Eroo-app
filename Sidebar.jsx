import React, { useState } from 'react';
import API from '../api';

export default function Sidebar({
  user,
  contacts,
  groups,
  onSelectChat,
  onLogout,
  onNavigate,
  currentView,
}) {
  const [search, setSearch] = useState('');
  const [showAddContact, setShowAddContact] = useState(false);
  const [phoneInput, setPhoneInput] = useState('');
  const [nameInput, setNameInput] = useState('');

  // Merge contacts and groups for display
  const allItems = [
    ...contacts.map(c => ({
      id: c.phone,
      chatId: `contact_${c.phone}`,
      name: c.saved_name || c.name,
      photo: c.photo,
      type: 'contact',
    })),
    ...groups.map(g => ({
      id: g.id,
      chatId: `group_${g.id}`,
      name: g.name,
      photo: g.photo,
      type: 'group',
    })),
  ];

  const filtered = allItems.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddContact = async () => {
    if (!phoneInput) return;
    try {
      await API.post('/users/contacts/sync', {
        contacts: [{ phone: phoneInput, name: nameInput || phoneInput }],
      });
      setPhoneInput('');
      setNameInput('');
      setShowAddContact(false);
      // Refresh the page to reload contacts
      window.location.reload();
    } catch (err) {
      alert('Failed to add contact. Make sure the phone number is registered on eroo.');
    }
  };

  // Simulate importing contacts from device (CSV)
  const handleImportCSV = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target.result;
      const lines = text.split('\n').filter(line => line.trim());
      const contacts = lines.map(line => {
        const parts = line.split(',');
        return { phone: parts[0].trim(), name: parts[1]?.trim() || parts[0] };
      });
      await API.post('/users/contacts/sync', { contacts });
      window.location.reload();
    };
    reader.readAsText(file);
  };

  return (
    <div
      style={{
        width: '320px',
        background: '#111b21',
        borderRight: '1px solid #2a3942',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '16px',
          background: '#1f2c33',
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <h3>eroo</h3>
        <div>
          <button onClick={() => onNavigate('profile')} style={iconBtn}>
            👤
          </button>
          <button onClick={() => onNavigate('settings')} style={iconBtn}>
            ⚙️
          </button>
          <button onClick={onLogout} style={iconBtn}>
            🚪
          </button>
        </div>
      </div>

      {/* Search */}
      <div style={{ padding: '8px 12px', background: '#1f2c33' }}>
        <input
          type="text"
          placeholder="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: '100%',
            padding: '8px 12px',
            borderRadius: '20px',
            border: 'none',
            background: '#2a3942',
            color: 'white',
            outline: 'none',
          }}
        />
      </div>

      {/* Action buttons */}
      <div style={{ padding: '8px 12px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        <button onClick={() => setShowAddContact(!showAddContact)} style={smallBtn}>
          ➕ Add Contact
        </button>
        <button onClick={() => onNavigate('feed')} style={smallBtn}>
          📰 Feed
        </button>
        <label style={smallBtn}>
          📂 Import CSV
          <input
            type="file"
            accept=".csv,.txt"
            onChange={handleImportCSV}
            style={{ display: 'none' }}
          />
        </label>
      </div>

      {/* Add contact form */}
      {showAddContact && (
        <div style={{ padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <input
            type="text"
            placeholder="Name (optional)"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            style={{
              padding: '6px 12px',
              borderRadius: '20px',
              border: 'none',
              background: '#2a3942',
              color: 'white',
              outline: 'none',
            }}
          />
          <div style={{ display: 'flex', gap: '6px' }}>
            <input
              type="text"
              placeholder="Phone number"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              style={{
                flex: 1,
                padding: '6px 12px',
                borderRadius: '20px',
                border: 'none',
                background: '#2a3942',
                color: 'white',
                outline: 'none',
              }}
            />
            <button onClick={handleAddContact} style={addBtn}>
              Add
            </button>
          </div>
        </div>
      )}

      {/* Contact/Group list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#667781' }}>
            No contacts or groups yet.<br />
            Add a contact to start chatting.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectChat(item.chatId)}
              style={{
                padding: '10px 16px',
                cursor: 'pointer',
                borderBottom: '1px solid #2a3942',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                transition: 'background 0.1s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = '#2a3942')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: '#25d366',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: 'bold',
                  overflow: 'hidden',
                }}
              >
                {item.photo ? (
                  <img
                    src={item.photo}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  item.name[0]?.toUpperCase() || '?'
                )}
              </div>
              <div>
                <div style={{ color: 'white' }}>{item.name}</div>
                <div style={{ fontSize: '0.8rem', color: '#667781' }}>
                  {item.type === 'group' ? `Group • ${groups.find(g => g.id === item.id)?.members?.length || 0} members` : 'Contact'}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const iconBtn = {
  background: 'transparent',
  border: 'none',
  color: 'white',
  cursor: 'pointer',
  fontSize: '1.2rem',
  marginLeft: '8px',
};

const smallBtn = {
  background: '#25d366',
  border: 'none',
  borderRadius: '20px',
  color: 'white',
  padding: '4px 12px',
  cursor: 'pointer',
  fontSize: '0.8rem',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
};

const addBtn = {
  background: '#25d366',
  border: 'none',
  borderRadius: '20px',
  color: 'white',
  padding: '4px 16px',
  cursor: 'pointer',
};