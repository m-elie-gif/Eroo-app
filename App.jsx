import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Auth from './components/Auth';
import Main from './components/Main';
import Admin from './components/Admin';
import { initSocket } from './api';

function App() {
  const [user, setUser] = useState(null);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      const u = JSON.parse(userData);
      setUser(u);
      const s = initSocket(u.id);
      setSocket(s);
      s.on('connect', () => console.log('🔌 Socket connected'));
      return () => s.disconnect();
    }
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    const s = initSocket(userData.id);
    setSocket(s);
  };

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    if (socket) socket.disconnect();
  };

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Main user={user} socket={socket} onLogout={handleLogout} />} />
        <Route path="/admin" element={<Admin user={user} />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;