import React, { useState, useEffect } from 'react';
import API from '../api';
import PostCreator from './PostCreator';

export default function Feed({ user, socket }) {
  const [posts, setPosts] = useState([]);

  const fetchFeed = async () => {
    const res = await API.get('/posts/feed');
    setPosts(res.data);
  };

  useEffect(() => {
    fetchFeed();
    if (socket) {
      socket.on('new_post', fetchFeed);
      return () => socket.off('new_post', fetchFeed);
    }
  }, [socket]);

  const handleLike = async (postId) => {
    await API.post(`/posts/${postId}/like`);
    fetchFeed();
  };

  const handleComment = async (postId, text) => {
    await API.post(`/posts/${postId}/comment`, { text });
    fetchFeed();
  };

  return (
    <div style={{ flex: 1, overflowY: 'auto', background: '#0b141a', padding: '16px' }}>
      <PostCreator onPost={fetchFeed} />
      {posts.map((post) => (
        <div
          key={post.id}
          style={{
            background: '#1f2c33',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '16px',
            color: 'white',
          }}
        >
          {/* User info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: '#25d366',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              {post.photo ? (
                <img src={post.photo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                post.name?.[0] || '?'
              )}
            </div>
            <strong>{post.name || 'Unknown'}</strong>
            <span style={{ fontSize: '0.7rem', color: '#667781' }}>
              {new Date(post.created_at).toLocaleDateString()}
            </span>
          </div>

          {/* Text */}
          <p>{post.text}</p>

          {/* Media (images/videos) */}
          {post.media && (() => {
            try {
              const mediaArr = JSON.parse(post.media);
              return mediaArr.map((url, idx) => (
                <img
                  key={idx}
                  src={url}
                  alt="post media"
                  style={{
                    maxWidth: '100%',
                    maxHeight: '300px',
                    borderRadius: '8px',
                    marginTop: '8px',
                    objectFit: 'cover',
                  }}
                />
              ));
            } catch { return null; }
          })()}

          {/* Location preview */}
          {post.location && (() => {
            try {
              const loc = JSON.parse(post.location);
              return (
                <div style={{ marginTop: '8px', fontSize: '0.85rem', color: '#25d366' }}>
                  📍 {loc.address || `${loc.lat?.toFixed(4)}, ${loc.lng?.toFixed(4)}`}
                  <br />
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${loc.lat}&mlon=${loc.lng}&zoom=15`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: '#53bdeb', textDecoration: 'none', fontSize: '0.7rem' }}
                  >
                    View on map →
                  </a>
                </div>
              );
            } catch { return null; }
          })()}

          {/* Like & Comment actions */}
          <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
            <button onClick={() => handleLike(post.id)} style={actionBtn}>
              ❤️ {post.like_count || 0}
            </button>
            <button style={actionBtn}>💬 {post.comment_count || 0}</button>
          </div>
        </div>
      ))}
    </div>
  );
}

const actionBtn = {
  background: 'transparent',
  border: 'none',
  color: '#667781',
  cursor: 'pointer',
  fontSize: '0.9rem',
};