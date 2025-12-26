import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

export const requestPermission = async (): Promise<string | null> => {
  try {
    const permission = await Notification.requestPermission();

    if (permission !== 'granted') {
      console.log('Notification permission denied');
      return null;
    }

    console.log('Notification permission granted');

    // Wait for Service Worker to be ready
    const registration = await navigator.serviceWorker.ready;
    console.log('Service Worker ready');

    const token = await getToken(messaging, {
      vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
      serviceWorkerRegistration: registration
    });

    console.log('FCM Token:', token);
    return token;

  } catch (error) {
    console.error('Error getting token:', error);
    return null;
  }
};

export const onMessageListener = (callback: (payload: any) => void) => {
  console.log('Setting up foreground message listener...');
  
  // Listen for messages when app is in foreground
  return onMessage(messaging, (payload) => {
    console.log('=== FOREGROUND MESSAGE ===');
    console.log('Payload:', payload);
    
    // Show browser notification manually in foreground
    if (payload.data && Notification.permission === 'granted') {
      const title = payload.data.title || 'New Notification';
      const options: NotificationOptions = {
        body: payload.data.body || '',
        icon: payload.data.imageUrl || '/vite.svg',
        badge: '/vite.svg',
        tag: 'foreground-' + Date.now(),
        requireInteraction: false, // Auto dismiss after a while
        vibrate: [200, 100, 200],
        data: payload.data
      };

      console.log('Showing foreground notification');
      const notification = new Notification(title, options);
      
      notification.onclick = () => {
        console.log('Foreground notification clicked');
        window.focus();
        notification.close();
        
        // Callback with click event
        callback({
          ...payload,
          clicked: true
        });
      };
    }
    
    // Always callback to update UI
    callback(payload);
  });
};

//Listen for messages from Service Worker
export const listenForServiceWorkerMessages = (callback: (data: any) => void) => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', (event) => {
      console.log('Message from SW:', event.data);
      
      if (event.data.type === 'NOTIFICATION_CLICKED') {
        callback(event.data.data);
      }
    });
  }
};

export { messaging };
