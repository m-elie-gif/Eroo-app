import React, { useState, useEffect, useRef } from 'react';
import API from '../api';
import LocationPicker from './LocationPicker';
import VideoCall from './VideoCall';
import Conference from './Conference';
import VoiceRecorder from './VoiceRecorder';

export default function Chat({ chatId, user, socket, onBack }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(null);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [showCall, setShowCall] = useState(false);
  const [showConference, setShowConference] = useState(false);
  const [callTarget, setCallTarget] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!chatId) return;
    API.get(`/messages/${chatId}`).then((res) => setMessages(res.data));

    if (socket) {
      const onNew = (msg) => {
        if (msg.chat_id === chatId) setMessages((prev) => [...prev, msg]);
      };
      const onStatus = ({ id, status }) => {
        setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
      };
      const onTyping = ({ userId, chatId: cid }) => {
        if (cid === chatId && userId !== user.id) setTyping(userId);
        setTimeout(() => setTyping(null), 2000);
      };

      socket.on('new_message', onNew);
      socket.on('message_status', onStatus);
      socket.on('typing', onTyping);

      return () => {
        socket.off('new_message', onNew);
        socket.off('message_status', onStatus);
        socket.off('typing', onTyping);
      };
    }
  }, [chatId, socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (text, type = 'text', media = null) => {
    if (!text && !media) return;
    const payload = { chatId, text: text || '', type, media };
    await API.post('/messages', payload);
    if (socket) socket.emit('send_message', payload);
    setInput('');
  };

  const handleTyping = () => {
    if (socket) socket.emit('typing', { chatId });
  };

  const handleLocationSelect = (location) => {
    const text = `📍 ${location.address}`;
    const media = JSON.stringify({ lat: location.lat, lng: location.lng, address: location.address });
    send(text, 'location', media);
    setShowLocationPicker(false);
  };

  // Voice recorder sends base64 audio
  const handleVoiceSend = (audioBase64) => {
    send('🎤 Voice note', 'audio', audioBase64);
  };

  if (!chatId)
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#667781' }}>
        Select a chat
      </div>
    );

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#0b141a' }}>
      {/* Header */}
      <div
        style={{
          padding: '12px 16px',
          background: '#1f2c33',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <button
          onClick={onBack}
          style={{ background: 'transparent', border: 'none', color: 'white', fontSize: '1.2rem', cursor: 'pointer' }}
        >
          ←
        </button>
        <strong>{chatId}</strong>
        {typing && <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: '#25d366' }}>typing...</span>}
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
        {messages.map((msg) => {
          let content = msg.text;
          if (msg.type === 'location' && msg.media) {
            try {
              const loc = JSON.parse(msg.media);
              content = `📍 ${loc.address || loc.lat + ', ' + loc.lng}`;
            } catch (e) {}
          }
          return (
            <div
              key={msg.id}
              style={{ textAlign: msg.sender_id === user.id ? 'right' : 'left', marginBottom: '8px' }}
            >
              <div
                style={{
                  display: 'inline-block',
                  background: msg.sender_id === user.id ? '#005c4b' : '#1f2c33',
                  color: 'white',
                  padding: '8px 14px',
                  borderRadius: '12px',
                  maxWidth: '70%',
                  wordWrap: 'break-word',
                }}
              >
                {content}
                <div style={{ fontSize: '0.6rem', color: '#667781' }}>
                  {new Date(msg.created_at).toLocaleTimeString()}
                  {msg.sender_id === user.id &&
                    ` ${msg.status === 'read' ? '✓✓' : msg.status === 'delivered' ? '✓' : '🕐'}`}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area with all new buttons */}
      <div
        style={{
          padding: '8px 12px',
          background: '#1f2c33',
          display: 'flex',
          gap: '6px',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        {/* Call buttons */}
        <button
          onClick={() => { setCallTarget(chatId); setShowCall(true); }}
          style={iconBtnStyle}
          title="Video Call"
        >
          📹
        </button>
        <button
          onClick={() => setShowConference(true)}
          style={iconBtnStyle}
          title="Conference Room"
        >
          👥
        </button>

        {/* Location */}
        <button
          onClick={() => setShowLocationPicker(true)}
          style={iconBtnStyle}
          title="Share location"
        >
          📍
        </button>

        {/* Voice Recorder */}
        <VoiceRecorder onSend={handleVoiceSend} />

        {/* Text input */}
        <input
          type="text"
          placeholder="Message"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') send(input);
            handleTyping();
          }}
          style={{
            flex: 1,
            padding: '10px 16px',
            borderRadius: '20px',
            border: 'none',
            background: '#2a3942',
            color: 'white',
            minWidth: '120px',
          }}
        />
        <button
          onClick={() => send(input)}
          style={{
            background: '#25d366',
            border: 'none',
            borderRadius: '50%',
            width: '44px',
            height: '44px',
            color: 'white',
            fontSize: '1.2rem',
            cursor: 'pointer',
          }}
        >
          ➤
        </button>
      </div>

      {/* Modals */}
      {showLocationPicker && (
        <LocationPicker
          onSelect={handleLocationSelect}
          onClose={() => setShowLocationPicker(false)}
        />
      )}
      {showCall && (
        <VideoCall targetId={callTarget} onEnd={() => { setShowCall(false); setCallTarget(null); }} />
      )}
      {showConference && (
        <Conference
          roomName={`eroo-${user.id}-${Date.now()}`}
          onEnd={() => setShowConference(false)}
        />
      )}
    </div>
  );
}

const iconBtnStyle = {
  background: 'transparent',
  border: 'none',
  color: '#8696a0',
  fontSize: '1.4rem',
  cursor: 'pointer',
  padding: '4px 6px',
};