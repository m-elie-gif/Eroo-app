import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';

const db = new Database('eroo.db');
db.pragma('foreign_keys = ON');

// ---------- CREATE TABLES ----------
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    phone TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    password TEXT,
    photo TEXT,
    bio TEXT,
    is_verified INTEGER DEFAULT 0,
    online INTEGER DEFAULT 0,
    last_seen INTEGER,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS contacts (
    user_id TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    contact_name TEXT,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (contact_phone) REFERENCES users(phone) ON DELETE CASCADE,
    PRIMARY KEY (user_id, contact_phone)
  );

CREATE TABLE IF NOT EXISTS push_subscriptions (
  user_id TEXT PRIMARY KEY,
  endpoint TEXT NOT NULL,
  keys TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

  CREATE TABLE IF NOT EXISTS posts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    text TEXT,
    media TEXT, -- JSON array of URLs
    type TEXT DEFAULT 'post', -- 'post', 'joke', 'news'
    location TEXT, -- JSON {lat, lng, address}
    created_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS post_likes (
    user_id TEXT NOT NULL,
    post_id TEXT NOT NULL,
    PRIMARY KEY (user_id, post_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS comments (
    id TEXT PRIMARY KEY,
    post_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    chat_id TEXT NOT NULL,
    sender_id TEXT NOT NULL,
    text TEXT,
    media TEXT,
    type TEXT DEFAULT 'text',
    reply_to TEXT,
    status TEXT DEFAULT 'sent',
    created_at INTEGER NOT NULL,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS groups (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    photo TEXT,
    created_by TEXT NOT NULL,
    is_channel INTEGER DEFAULT 0,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS group_members (
    group_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    role TEXT DEFAULT 'member',
    joined_at INTEGER NOT NULL,
    PRIMARY KEY (group_id, user_id),
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS user_ranks (
    user_id TEXT PRIMARY KEY,
    points INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    updated_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT,
    body TEXT,
    data TEXT, -- JSON
    read INTEGER DEFAULT 0,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

// ---------- EXPORT QUERIES ----------
export function findUserByPhone(phone) {
  return db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);
}
export function findUserById(id) {
  return db.prepare('SELECT id, name, phone, photo, bio, online, last_seen FROM users WHERE id = ?').get(id);
}
export function createUser(id, phone, name, password = null) {
  const stmt = db.prepare('INSERT INTO users (id, phone, name, password, created_at) VALUES (?, ?, ?, ?, ?)');
  stmt.run(id, phone, name, password, Date.now());
}
export function updateUser(id, data) {
  const { name, photo, bio } = data;
  db.prepare('UPDATE users SET name = COALESCE(?, name), photo = COALESCE(?, photo), bio = COALESCE(?, bio) WHERE id = ?')
    .run(name, photo, bio, id);
}
export function setUserOnline(id, online) {
  db.prepare('UPDATE users SET online = ?, last_seen = ? WHERE id = ?').run(online ? 1 : 0, Date.now(), id);
}

export function addContact(userId, contactPhone, contactName = null) {
  db.prepare('INSERT OR IGNORE INTO contacts (user_id, contact_phone, contact_name, created_at) VALUES (?, ?, ?, ?)')
    .run(userId, contactPhone, contactName, Date.now());
}
export function getContacts(userId) {
  return db.prepare(`
    SELECT u.id, u.name, u.phone, u.photo, u.online, u.last_seen, c.contact_name as saved_name
    FROM contacts c JOIN users u ON u.phone = c.contact_phone
    WHERE c.user_id = ?
  `).all(userId);
}

export function createPost(id, userId, text, media, type = 'post', location = null) {
  const stmt = db.prepare('INSERT INTO posts (id, user_id, text, media, type, location, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
  stmt.run(id, userId, text, JSON.stringify(media), type, JSON.stringify(location), Date.now());
}
export function getFeed(userId, limit = 20, offset = 0) {
  return db.prepare(`
    SELECT p.*, u.name, u.photo,
      (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id) as like_count,
      (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comment_count,
      (SELECT 1 FROM post_likes WHERE user_id = ? AND post_id = p.id) as liked
    FROM posts p JOIN users u ON u.id = p.user_id
    ORDER BY p.created_at DESC LIMIT ? OFFSET ?
  `).all(userId, limit, offset);
}
export function likePost(userId, postId) {
  db.prepare('INSERT OR IGNORE INTO post_likes (user_id, post_id) VALUES (?, ?)').run(userId, postId);
}
export function unlikePost(userId, postId) {
  db.prepare('DELETE FROM post_likes WHERE user_id = ? AND post_id = ?').run(userId, postId);
}
export function addComment(id, postId, userId, text) {
  db.prepare('INSERT INTO comments (id, post_id, user_id, text, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(id, postId, userId, text, Date.now());
}
export function getComments(postId) {
  return db.prepare('SELECT c.*, u.name, u.photo FROM comments c JOIN users u ON u.id = c.user_id WHERE c.post_id = ? ORDER BY c.created_at').all(postId);
}

export function saveMessage(id, chatId, senderId, text, media, type = 'text', replyTo = null) {
  const stmt = db.prepare('INSERT INTO messages (id, chat_id, sender_id, text, media, type, reply_to, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  stmt.run(id, chatId, senderId, text, media ? JSON.stringify(media) : null, type, replyTo, 'sent', Date.now());
}
export function getMessages(chatId, limit = 50) {
  return db.prepare(`
    SELECT m.*, u.name as sender_name, u.photo as sender_photo
    FROM messages m JOIN users u ON u.id = m.sender_id
    WHERE m.chat_id = ?
    ORDER BY m.created_at DESC LIMIT ?
  `).all(chatId, limit).reverse();
}
export function updateMessageStatus(messageId, status) {
  db.prepare('UPDATE messages SET status = ? WHERE id = ?').run(status, messageId);
}
export function deleteMessage(messageId) {
  db.prepare('DELETE FROM messages WHERE id = ?').run(messageId);
}

export function createGroup(id, name, createdBy, isChannel = 0) {
  db.prepare('INSERT INTO groups (id, name, created_by, is_channel, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(id, name, createdBy, isChannel ? 1 : 0, Date.now());
}
export function addGroupMember(groupId, userId) {
  db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id, joined_at) VALUES (?, ?, ?)')
    .run(groupId, userId, Date.now());
}
export function getGroups(userId) {
  return db.prepare(`
    SELECT g.* FROM groups g JOIN group_members gm ON gm.group_id = g.id WHERE gm.user_id = ?
  `).all(userId);
}

export function addNotification(id, userId, title, body, data = null) {
  db.prepare('INSERT INTO notifications (id, user_id, title, body, data, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(id, userId, title, body, JSON.stringify(data), Date.now());
}
export function getNotifications(userId) {
  return db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC').all(userId);
}

export default db;