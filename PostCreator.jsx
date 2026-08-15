import React, { useState } from 'react';
import API from '../api';
import LocationPicker from './LocationPicker';

export default function PostCreator({ onPost }) {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [location, setLocation] = useState(null);
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  const handleSubmit = async () => {
    if (!text && !file && !location) return;
    const formData = new FormData();
    formData.append('text', text);
    if (file) formData.append('media', file);
    if (location) {
      formData.append('location', JSON.stringify({
        lat: location.lat,
        lng: location.lng,
        address: location.address,
      }));
    }
    await API.post('/posts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    setText('');
    setFile(null);
    setLocation(null);
    onPost();
  };

  return (
    <div style={{ background: '#1f2c33', borderRadius: '12px', padding: '16px', marginBottom: '16px' }}>
      <textarea
        placeholder="What's on your mind?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        style={{
          width: '100%',
          padding: '8px',
          borderRadius: '8px',
          border: 'none',
          background: '#2a3942',
          color: 'white',
          resize: 'vertical',
          minHeight: '60px',
        }}
      />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px', alignItems: 'center' }}>
        <input
          type="file"
          onChange={(e) => setFile(e.target.files[0])}
          style={{ color: 'white', maxWidth: '150px' }}
        />
        <button
          onClick={() => setShowLocationPicker(true)}
          style={{
            background: location ? '#25d366' : '#2a3942',
            border: 'none',
            borderRadius: '20px',
            padding: '6px 14px',
            color: 'white',
            cursor: 'pointer',
            fontSize: '0.9rem',
          }}
        >
          📍 {location ? 'Location set' : 'Add location'}
        </button>
        {location && (
          <button
            onClick={() => setLocation(null)}
            style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}
          >
            ✕
          </button>
        )}
        <button
          onClick={handleSubmit}
          style={{
            background: '#25d366',
            border: 'none',
            borderRadius: '20px',
            padding: '8px 24px',
            color: 'white',
            cursor: 'pointer',
            fontWeight: 'bold',
            marginLeft: 'auto',
          }}
        >
          Post
        </button>
      </div>

      {/* Location Picker Modal */}
      {showLocationPicker && (
        <LocationPicker
          onSelect={(loc) => {
            setLocation(loc);
            setShowLocationPicker(false);
          }}
          onClose={() => setShowLocationPicker(false)}
        />
      )}
    </div>
  );
}