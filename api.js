import axios from 'axios';
import io from 'socket.io-client';

const API = axios.create({ baseURL: '/api' });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let socket = null;
export function initSocket(userId) {
  socket = io('/', { query: { userId } });
  return socket;
}
export function getSocket() { return socket; }

export default API;