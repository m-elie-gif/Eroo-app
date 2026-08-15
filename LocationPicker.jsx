import React, { useState, useEffect, useRef } from 'react';

export default function LocationPicker({ onSelect, onClose }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [location, setLocation] = useState(null); // { lat, lng, address }
  const [searchQuery, setSearchQuery] = useState('');
  const mapRef = useRef(null);

  // Get user's current position
  const getCurrentPosition = () => {
    setLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        await fetchAddress(latitude, longitude);
        setLoading(false);
      },
      (err) => {
        setError(`Unable to retrieve location: ${err.message}`);
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Reverse geocoding using OpenStreetMap Nominatim (free, no key)
  const fetchAddress = async (lat, lng) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=16&addressdetails=1`
      );
      const data = await res.json();
      const address = data.display_name || `${lat}, ${lng}`;
      setLocation({ lat, lng, address });
    } catch (err) {
      setLocation({ lat, lng, address: `${lat}, ${lng}` });
    }
  };

  // Search for a place by name (forward geocoding)
  const searchPlace = async () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchQuery)}&format=json&limit=1`
      );
      const data = await res.json();
      if (data.length === 0) {
        setError('No place found. Try a different search.');
        setLoading(false);
        return;
      }
      const { lat, lon, display_name } = data[0];
      await fetchAddress(parseFloat(lat), parseFloat(lon));
    } catch (err) {
      setError('Search failed. Please try again.');
    }
    setLoading(false);
  };

  // Handle Enter key on search
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') searchPlace();
  };

  // Build OpenStreetMap embed URL
  const getMapEmbedUrl = () => {
    if (!location) return '';
    const { lat, lng } = location;
    const zoom = 15;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${lng-0.02},${lat-0.02},${lng+0.02},${lat+0.02}&layer=mapnik&marker=${lat},${lng}`;
  };

  // Confirm selection
  const handleConfirm = () => {
    if (location) {
      onSelect({
        lat: location.lat,
        lng: location.lng,
        address: location.address,
      });
    }
  };

  // Auto-fetch location on mount
  useEffect(() => {
    getCurrentPosition();
  }, []);

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <div style={headerStyle}>
          <h3>📍 Share Location</h3>
          <button onClick={onClose} style={closeBtnStyle}>✕</button>
        </div>

        {/* Search bar */}
        <div style={searchBarStyle}>
          <input
            type="text"
            placeholder="Search for a place..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            style={searchInputStyle}
          />
          <button onClick={searchPlace} style={searchBtnStyle}>🔍</button>
          <button onClick={getCurrentPosition} style={searchBtnStyle} title="Use my current location">
            📍
          </button>
        </div>

        {/* Status / Error */}
        {loading && <p style={statusStyle}>Loading location...</p>}
        {error && <p style={errorStyle}>⚠️ {error}</p>}

        {/* Map preview */}
        {location && (
          <div style={mapContainerStyle}>
            <iframe
              src={getMapEmbedUrl()}
              style={mapIframeStyle}
              title="Location map"
              loading="lazy"
            />
            <div style={addressBoxStyle}>
              <strong>📍 {location.address}</strong>
              <br />
              <span style={{ fontSize: '0.8rem', color: '#8696a0' }}>
                {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
              </span>
            </div>
          </div>
        )}

        {/* Actions */}
        <div style={actionsStyle}>
          <button onClick={onClose} style={cancelBtnStyle}>Cancel</button>
          <button
            onClick={handleConfirm}
            disabled={!location}
            style={{
              ...confirmBtnStyle,
              opacity: location ? 1 : 0.5,
              cursor: location ? 'pointer' : 'not-allowed',
            }}
          >
            ✅ Share Location
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Styles ----------
const overlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  background: 'rgba(0,0,0,0.6)',
  backdropFilter: 'blur(4px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 9999,
  padding: '1rem',
};

const modalStyle = {
  background: '#1f2c33',
  borderRadius: '20px',
  padding: '1.5rem',
  maxWidth: '500px',
  width: '100%',
  color: '#e9edef',
  boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
  maxHeight: '90vh',
  overflowY: 'auto',
};

const headerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '1rem',
};

const closeBtnStyle = {
  background: 'transparent',
  border: 'none',
  color: '#8696a0',
  fontSize: '1.4rem',
  cursor: 'pointer',
  padding: '0 4px',
};

const searchBarStyle = {
  display: 'flex',
  gap: '8px',
  marginBottom: '1rem',
};

const searchInputStyle = {
  flex: 1,
  padding: '10px 14px',
  borderRadius: '20px',
  border: '1px solid #2a3942',
  background: '#111b21',
  color: '#e9edef',
  fontSize: '0.95rem',
  outline: 'none',
};

const searchBtnStyle = {
  background: '#2a3942',
  border: 'none',
  borderRadius: '50%',
  width: '44px',
  height: '44px',
  color: '#e9edef',
  fontSize: '1.2rem',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const statusStyle = {
  color: '#8696a0',
  textAlign: 'center',
  padding: '0.5rem',
};

const errorStyle = {
  color: '#ef4444',
  textAlign: 'center',
  padding: '0.5rem',
  fontSize: '0.9rem',
};

const mapContainerStyle = {
  marginBottom: '1rem',
};

const mapIframeStyle = {
  width: '100%',
  height: '250px',
  border: 'none',
  borderRadius: '12px',
};

const addressBoxStyle = {
  marginTop: '8px',
  padding: '10px 14px',
  background: '#111b21',
  borderRadius: '12px',
  border: '1px solid #2a3942',
};

const actionsStyle = {
  display: 'flex',
  gap: '12px',
  justifyContent: 'flex-end',
  marginTop: '0.5rem',
};

const cancelBtnStyle = {
  padding: '10px 24px',
  borderRadius: '40px',
  border: '1px solid #2a3942',
  background: 'transparent',
  color: '#8696a0',
  fontWeight: '600',
  cursor: 'pointer',
};

const confirmBtnStyle = {
  padding: '10px 28px',
  borderRadius: '40px',
  border: 'none',
  background: '#25d366',
  color: '#111b21',
  fontWeight: '700',
  cursor: 'pointer',
};