import React from 'react';

export default function Conference({ roomName, onEnd }) {
  const iframeRef = React.useRef(null);

  React.useEffect(() => {
    // Auto-close iframe on unmount
    return () => {
      if (iframeRef.current) {
        iframeRef.current.src = '';
      }
    };
  }, []);

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ color: 'white' }}>👥 Conference: {roomName}</h3>
          <button onClick={onEnd} style={{ background: '#ef4444', border: 'none', padding: '8px 16px', borderRadius: '20px', color: 'white', cursor: 'pointer' }}>✕ End</button>
        </div>
        <iframe
          ref={iframeRef}
          src={`https://meet.jit.si/${roomName}?config.startWithAudioMuted=true&config.startWithVideoMuted=false`}
          style={{ width: '100%', height: '500px', border: 'none', borderRadius: '12px' }}
          allow="camera; microphone; autoplay; encrypted-media"
          title="Conference"
        />
      </div>
    </div>
  );
}

const overlayStyle = {
  position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
  background: 'rgba(0,0,0,0.8)', zIndex: 9999,
  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
};
const modalStyle = {
  background: '#1f2c33', borderRadius: '20px', padding: '1.5rem',
  maxWidth: '900px', width: '100%'
};