import { useEffect } from 'react';
import API from '../api';

export default function PushManager({ user }) {
  useEffect(() => {
    if (!user) return;
    const subscribe = async () => {
      try {
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') return;

        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array('BPds-NOqTZeWfvb-AORBqgDdwSdeqv7V0pN7Z0cYYzPpDNbyuhlwZ1bbVYhmrGvQIb1v7rO0RZ7Kxm06Gcvcm60'), // REPLACE WITH YOUR KEY
        });

        await API.post('/push/subscribe', { subscription });
        console.log('✅ Push subscribed');
      } catch (err) {
        console.error('Push subscription failed:', err);
      }
    };
    subscribe();
  }, [user]);

  return null;
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}