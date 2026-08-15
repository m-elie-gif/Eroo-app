import React, { useState, useRef } from 'react';

export default function VoiceRecorder({ onSend }) {
  const [recording, setRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = reader.result.split(',')[1];
          onSend(base64);
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach(t => t.stop());
      };

      mediaRecorder.start();
      setRecording(true);
      setDuration(0);
      timerRef.current = setInterval(() => setDuration(d => d + 1), 1000);
    } catch (err) {
      alert('Microphone access denied.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      clearInterval(timerRef.current);
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: '#1f2c33', padding: '4px 12px', borderRadius: '30px' }}>
      <button
        onMouseDown={startRecording}
        onMouseUp={stopRecording}
        onTouchStart={startRecording}
        onTouchEnd={stopRecording}
        style={{
          background: recording ? '#ef4444' : '#25d366',
          border: 'none',
          borderRadius: '50%',
          width: '44px',
          height: '44px',
          color: 'white',
          fontSize: '1.2rem',
          cursor: 'pointer',
          transition: '0.2s',
          animation: recording ? 'pulse 0.8s infinite' : 'none',
        }}
      >
        {recording ? '⏹' : '🎤'}
      </button>
      {recording && <span style={{ color: '#ef4444', fontWeight: 'bold' }}>🔴 {duration}s</span>}
      <span style={{ fontSize: '0.8rem', color: '#8696a0' }}>Hold to record, release to send</span>
      <style>{`
        @keyframes pulse { 0% { transform: scale(1); } 50% { transform: scale(1.1); } 100% { transform: scale(1); } }
      `}</style>
    </div>
  );
}