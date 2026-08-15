import { saveMessage, getMessages, updateMessageStatus, findUserById, addNotification, findUserByPhone } from './database.js';
import { v4 as uuidv4 } from 'uuid';
import { sendPushNotification } from './routes/push.js';

export default function setupSocket(io) {
  io.on('connection', (socket) => {
    let userId = null;

    socket.on('authenticate', ({ token }) => {
      userId = socket.handshake.query.userId;
      if (userId) {
        socket.join(`user_${userId}`);
        socket.broadcast.emit('user_online', { userId });
      }
    });

    socket.on('join', ({ chatId }) => {
      socket.join(chatId);
    });

    socket.on('send_message', (data) => {
      const { chatId, text, media, type = 'text', replyTo } = data;
      if (!chatId) return;
      const id = uuidv4();
      saveMessage(id, chatId, userId, text, media, type, replyTo);
      const msg = { id, chatId, sender_id: userId, text, media, type, replyTo, created_at: Date.now(), status: 'sent' };
      io.to(chatId).emit('new_message', msg);

      // Simulate delivery & read
      setTimeout(() => {
        updateMessageStatus(id, 'delivered');
        io.to(chatId).emit('message_status', { id, status: 'delivered' });
      }, 1000);
      setTimeout(() => {
        updateMessageStatus(id, 'read');
        io.to(chatId).emit('message_status', { id, status: 'read' });
      }, 3000);

      // --- PUSH NOTIFICATION ---
      if (chatId.startsWith('contact_')) {
        const targetPhone = chatId.replace('contact_', '');
        const targetUser = findUserByPhone(targetPhone);
        if (targetUser && targetUser.id !== userId) {
          sendPushNotification(targetUser.id, 'New message from ' + (findUserById(userId)?.name || 'Someone'), text || '📎 Attachment', { chatId });
        }
      }
    });

    socket.on('typing', ({ chatId }) => {
      socket.to(chatId).emit('typing', { userId, chatId });
    });

    socket.on('mark_read', ({ chatId }) => {
      const msgs = getMessages(chatId);
      msgs.forEach(m => {
        if (m.sender_id !== userId) {
          updateMessageStatus(m.id, 'read');
          io.to(chatId).emit('message_status', { id: m.id, status: 'read' });
        }
      });
    });

    socket.on('call_offer', ({ targetId, offer }) => {
      socket.to(`user_${targetId}`).emit('incoming_call', { from: userId, offer });
    });
    socket.on('call_answer', ({ targetId, answer }) => {
      socket.to(`user_${targetId}`).emit('call_accepted', { from: userId, answer });
    });
    socket.on('ice_candidate', ({ targetId, candidate }) => {
      socket.to(`user_${targetId}`).emit('ice_candidate', { from: userId, candidate });
    });
    socket.on('call_end', ({ targetId }) => {
      socket.to(`user_${targetId}`).emit('call_ended', { from: userId });
    });

    socket.on('disconnect', () => {
      if (userId) {
        socket.broadcast.emit('user_offline', { userId });
      }
    });
  });
}