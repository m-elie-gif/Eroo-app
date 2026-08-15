import React, { useState, useEffect, useRef } from 'react';
import { getSocket } from '../api';

export default function VideoCall({ targetId, onEnd }) {
  const [status, setStatus] = useState('connecting'); // connecting, ringing, active, ended
  const [remoteStream, setRemoteStream] = useState(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerRef = useRef(null);
  const socket = getSocket();

  useEffect(() => {
    const startCall = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;

        const configuration = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };
        const peer = new RTCPeerConnection(configuration);
        peerRef.current = peer;

        stream.getTracks().forEach(track => peer.addTrack(track, stream));

        peer.ontrack = (event) => {
          setRemoteStream(event.streams[0]);
          if (remoteVideoRef.current) remoteVideoRef.current.srcObject = event.streams[0];
        };

        peer.onicecandidate = (event) => {
          if (event.candidate) {
            socket.emit('ice_candidate', { targetId, candidate: event.candidate });
          }
        };

        // Create offer
        const offer = await peer.createOffer();
        await peer.setLocalDescription(offer);
        socket.emit('call_offer', { targetId, offer });
        setStatus('ringing');

        // Listen for answer
        socket.on('call_answer', async ({ from, answer }) => {
          if (from === targetId) {
            await peer.setRemoteDescription(new RTCSessionDescription(answer));
            setStatus('active');
          }
        });

        socket.on('ice_candidate', async ({ from, candidate }) => {
          if (from === targetId) {
            await peer.addIceCandidate(new RTCIceCandidate(candidate));
          }
        });

        socket.on('call_ended', ({ from }) => {
          if (from === targetId) {
            setStatus('ended');
            onEnd();
          }
        });

      } catch (err) {
        console.error('Call failed:', err);
        setStatus('ended');
      }
    };

    startCall();

    return () => {
      peerRef.current?.close();
      socket.off('call_answer');
      socket.off('ice_candidate');
      socket.off('call_ended');
    };
  }, [targetId]);

  if (status === 'ended') return null;

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <h3 style={{ color: 'white' }}>📹 Call with {targetId}</h3>
        <div style={videoContainerStyle}>
          <video ref={remoteVideoRef} autoPlay playsInline style={remoteVideoStyle} />
          <video ref={localVideoRef} autoPlay playsInline muted style={localVideoStyle} />
        </div>
        <div style={controlsStyle}>
          <button onClick={() => { peerRef.current?.close(); socket.emit('call_end', { targetId }); onEnd(); }} style={endCallBtn}>
            ❌ End Call
          </button>
        </div>
        <div style={{ color: '#8696a0', textAlign: 'center' }}>{status === 'ringing' ? '🔔 Ringing...' : '📞 Connected'}</div>
      </div>
    </div>
  );
}

const overlayStyle = {
  position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
  background: 'rgba(0,0,0,0.8)', zIndex: 9999,
  display: 'flex', alignItems: 'center', justifyContent: 'center'
};
const modalStyle = {
  background: '#1f2c33', borderRadius: '20px', padding: '2rem',
  maxWidth: '700px', width: '100%'
};
const videoContainerStyle = { position: 'relative', margin: '1rem 0' };
const remoteVideoStyle = { width: '100%', borderRadius: '12px', background: '#111b21' };
const localVideoStyle = {
  position: 'absolute', bottom: '12px', right: '12px',
  width: '120px', borderRadius: '8px', border: '2px solid #25d366'
};
const controlsStyle = { display: 'flex', justifyContent: 'center', gap: '1rem', margin: '1rem 0' };
const endCallBtn = {
  background: '#ef4444', border: 'none', padding: '12px 30px',
  borderRadius: '40px', color: 'white', fontWeight: 'bold', cursor: 'pointer'
};