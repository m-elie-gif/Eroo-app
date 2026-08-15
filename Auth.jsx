import React, { useState } from 'react';
import API from '../api';

export default function Auth({ onLogin }) {
  const [step, setStep] = useState('phone'); // 'phone' | 'verify'
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  const sendOtp = async () => {
    try {
      await API.post('/auth/send-otp', { phone });
      setStep('verify');
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send OTP');
    }
  };

  const verifyOtp = async () => {
    try {
      const res = await API.post('/auth/verify-otp', { phone, otp });
      onLogin(res.data.user, res.data.token);
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid OTP');
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: '#1f2c33' }}>
      <div style={{ background: 'white', padding: '2.5rem', borderRadius: '20px', maxWidth: '380px', width: '100%' }}>
        <h1 style={{ textAlign: 'center', color: '#075e54', marginBottom: '1.5rem' }}>eroo</h1>
        {step === 'phone' ? (
          <>
            <input type="tel" placeholder="Phone Number" value={phone} onChange={e => setPhone(e.target.value)}
              style={inputStyle} />
            <button onClick={sendOtp} style={btnStyle}>Send OTP</button>
          </>
        ) : (
          <>
            <p style={{ textAlign: 'center', color: '#667781' }}>OTP sent to {phone}</p>
            <input type="text" placeholder="Enter OTP" value={otp} onChange={e => setOtp(e.target.value)}
              style={inputStyle} />
            <button onClick={verifyOtp} style={btnStyle}>Verify</button>
            <p style={{ textAlign: 'center', marginTop: '1rem', cursor: 'pointer', color: '#075e54' }}
              onClick={() => setStep('phone')}>Change number</p>
          </>
        )}
        {error && <p style={{ color: 'red', fontSize: '0.9rem', marginTop: '1rem' }}>{error}</p>}
      </div>
    </div>
  );
}

const inputStyle = {
  width: '100%', padding: '12px', marginBottom: '12px', borderRadius: '8px',
  border: '1px solid #ddd', fontSize: '1rem'
};
const btnStyle = {
  width: '100%', padding: '12px', background: '#25d366', border: 'none',
  borderRadius: '8px', color: 'white', fontWeight: '700', fontSize: '1rem', cursor: 'pointer'
};