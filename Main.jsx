import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Chat from './Chat';
import Feed from './Feed';
import Profile from './Profile';
import Settings from './Settings';
import PushManager from './PushManager';
import API, { getSocket } from '../api';

export default function Main({ user, socket, onLogout }) {
  const [contacts, setContacts] = useState([]);
  const [groups, setGroups] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [view, setView] = useState('feed');

  const fetchAll = async () => {
    const [cRes, gRes] = await Promise.all([
      API.get('/users/contacts'),
      API.get('/groups')
    ]);
    setContacts(cRes.data);
    setGroups(gRes.data);
  };

  useEffect(() => {
    fetchAll();
    if (socket) {
      socket.on('new_message', () => fetchAll());
      socket.on('message_status', () => fetchAll());
    }
  }, [socket]);

  const handleSelectChat = (chatId) => {
    setCurrentChatId(chatId);
    setView('chat');
  };

  const renderView = () => {
    switch (view) {
      case 'chat':
        return <Chat chatId={currentChatId} user={user} socket={socket} onBack={() => setView('feed')} />;
      case 'profile':
        return <Profile user={user} onBack={() => setView('feed')} />;
      case 'settings':
        return <Settings user={user} onBack={() => setView('feed')} />;
      default:
        return <Feed user={user} socket={socket} />;
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar
        user={user}
        contacts={contacts}
        groups={groups}
        onSelectChat={handleSelectChat}
        onLogout={onLogout}
        onNavigate={setView}
        currentView={view}
      />
      <div style={{ flex: 1 }}>
        {renderView()}
      </div>
      <PushManager user={user} />
    </div>
  );
}