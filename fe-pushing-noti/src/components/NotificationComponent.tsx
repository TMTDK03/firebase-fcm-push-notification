import React, { useState, useEffect } from 'react';
import { 
  requestPermission, 
  onMessageListener, 
  listenForServiceWorkerMessages 
} from '../firebase-config';
import { sendNotification } from '../services/notificationService';
import type { NotificationPayload } from '../types/notification.types';

interface ReceivedNotification {
  title: string;
  body: string;
  timestamp: string;
  id: number;
  source: 'foreground' | 'background' | 'clicked';
}

const NotificationComponent: React.FC = () => {
    const [token, setToken] = useState<string>('');
    const [otherToken, setOtherToken] = useState<string>('');
    const [notification, setNotification] = useState<NotificationPayload>({
        title: 'Hello from Tab 1',
        body: 'This is a test notification',
        imageUrl: ''
    });
    const [receivedNotification, setReceivedNotification] = useState<ReceivedNotification | null>(null);
    const [notificationHistory, setNotificationHistory] = useState<ReceivedNotification[]>([]);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<string>('');
    const [swStatus, setSWStatus] = useState<string>('Checking...');

    useEffect(() => {
        const init = async () => {
            try {
                console.log('Initializing...');
                
                // Check Service Worker support
                if (!('serviceWorker' in navigator)) {
                    setSWStatus('Service Worker not supported');
                    return;
                }

                // Wait for SW to be ready
                const registration = await navigator.serviceWorker.ready;
                console.log('Service Worker ready:', registration.scope);
                setSWStatus('Service Worker active');
                
                // Small delay to ensure SW is fully ready
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                const fcmToken = await requestPermission();
                if (fcmToken) {
                    setToken(fcmToken);
                    setStatus('Ready to receive notifications');
                } else {
                    setStatus('Failed to get FCM token - Please allow notifications');
                }
            } catch (error) {
                console.error('Init error:', error);
                setStatus('Error: ' + error);
                setSWStatus('Service Worker error');
            }
        };

        init();

        //Listen for foreground messages
        const unsubscribeForeground = onMessageListener((payload) => {
            console.log('Foreground message received:', payload);
            
            if (payload.data) {
                const newNotif: ReceivedNotification = {
                    title: payload.data.title,
                    body: payload.data.body,
                    timestamp: new Date().toLocaleTimeString(),
                    id: Date.now(),
                    source: payload.clicked ? 'clicked' : 'foreground'
                };
                
                setReceivedNotification(newNotif);
                setNotificationHistory(prev => [newNotif, ...prev].slice(0, 10));
                setStatus('New notification received (foreground)');
            }
        });

        // Listen for Service Worker messages (background notifications)
        listenForServiceWorkerMessages((data) => {
            console.log('Background notification clicked:', data);
            
            const newNotif: ReceivedNotification = {
                title: data.title || 'Background notification',
                body: data.body || '',
                timestamp: new Date().toLocaleTimeString(),
                id: Date.now(),
                source: 'background'
            };
            
            setReceivedNotification(newNotif);
            setNotificationHistory(prev => [newNotif, ...prev].slice(0, 10));
            setStatus('Background notification clicked');
        });

        // Listen for page visibility changes
        const handleVisibilityChange = () => {
            console.log('Visibility changed:', document.visibilityState);
            if (document.visibilityState === 'visible') {
                setStatus('Tab is now visible');
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            unsubscribeForeground();
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, []);

    const handleSendNotification = async () => {
        if (!otherToken) {
            alert('Please enter FCM token!');
            return;
        }

        setLoading(true);
        setStatus('Sending notification...');

        try {
            const response = await sendNotification({
                tokens: otherToken,
                ...notification
            });

            setStatus('Notification sent successfully!');
            console.log('Response:', response);
        } catch (error: any) {
            setStatus('Error: ' + (error.response?.data?.message || error.message));
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const copyToken = () => {
        if (token) {
            navigator.clipboard.writeText(token);
            alert('Token copied to clipboard!');
        }
    };

    const testLocalNotification = () => {
        if (Notification.permission === 'granted') {
            new Notification('Test Notification', {
                body: 'This is a local test notification',
                icon: '/vite.svg',
                badge: '/vite.svg',
                requireInteraction: true
            });
        } else {
            alert('Please allow notifications first!');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header Card */}
                <div className="bg-white rounded-2xl shadow-xl p-8">
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">
                        Firebase Push Notification Demo
                    </h1>
                    <p className="text-gray-600">Test notifications like Facebook/Gmail</p>
                    
                    {/* Service Worker Status */}
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg flex items-center gap-3">
                        <span className="text-sm font-medium">Service Worker:</span>
                        <span className={`text-sm  text-green-600 }`}>
                            {swStatus}
                        </span>
                    </div>
                </div>

                {/* Status Card */}
                {status && (
                    <div className={`p-4 rounded-lg bg-green-50 text-green-800
                    }`}>
                        {status}
                    </div>
                )}

                {/* Token Card */}
                {token && (
                    <div className="bg-white rounded-xl shadow-lg p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                                <h3 className="font-semibold mb-2">Your FCM Token:</h3>
                                <p className="text-xs text-gray-600 break-all font-mono bg-gray-50 p-3 rounded">
                                    {token}
                                </p>
                            </div>
                            <button
                                onClick={copyToken}
                                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors whitespace-nowrap"
                            >
                                Copy
                            </button>
                        </div>
                    </div>
                )}

                {/* Send Notification Form */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="font-bold text-lg mb-4">Send Notification</h3>
                    
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Recipient FCM Token
                            </label>
                            <input
                                type="text"
                                value={otherToken}
                                onChange={(e) => setOtherToken(e.target.value)}
                                placeholder="Paste FCM token here..."
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Title</label>
                            <input
                                type="text"
                                value={notification.title}
                                onChange={(e) => setNotification({ ...notification, title: e.target.value })}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Body</label>
                            <textarea
                                value={notification.body}
                                onChange={(e) => setNotification({ ...notification, body: e.target.value })}
                                rows={3}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Image URL (Optional)</label>
                            <input
                                type="text"
                                value={notification.imageUrl}
                                onChange={(e) => setNotification({ ...notification, imageUrl: e.target.value })}
                                placeholder="https://example.com/image.png"
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={handleSendNotification}
                                disabled={loading || !token || !otherToken}
                                className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                {loading ? 'Sending...' : 'Send to Other Tab'}
                            </button>
                            
                            <button
                                onClick={testLocalNotification}
                                className="px-6 py-3 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-all"
                            >
                                Test Local
                            </button>
                        </div>
                    </div>
                </div>

                {/* Latest Notification */}
                {receivedNotification && (
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6 animate-pulse">
                        <h3 className="font-bold text-green-800 mb-3 flex items-center gap-2">
                            Latest Notification ({receivedNotification.source})
                        </h3>
                        <div className="bg-white rounded-lg p-4">
                            <p className="font-bold text-lg">{receivedNotification.title}</p>
                            <p className="text-gray-700 mt-1">{receivedNotification.body}</p>
                            <p className="text-xs text-gray-500 mt-2">
                                {receivedNotification.timestamp}
                            </p>
                        </div>
                    </div>
                )}

                {/* Notification History */}
                {notificationHistory.length > 0 && (
                    <div className="bg-white rounded-xl shadow-lg p-6">
                        <h3 className="font-bold text-lg mb-4">
                            Notification History ({notificationHistory.length})
                        </h3>
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {notificationHistory.map((notif) => (
                                <div 
                                    key={notif.id} 
                                    className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <p className="font-medium">{notif.title}</p>
                                            <p className="text-sm text-gray-600 mt-1">{notif.body}</p>
                                        </div>
                                        <span className={`text-xs px-2 py-1 rounded ${
                                            notif.source === 'foreground' ? 'bg-blue-100 text-blue-800' :
                                            notif.source === 'background' ? 'bg-purple-100 text-purple-800' :
                                            'bg-green-100 text-green-800'
                                        }`}>
                                            {notif.source}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-400 mt-2">{notif.timestamp}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Instructions */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6">
                    <h3 className="font-bold mb-3">How to Test:</h3>
                    <ol className="space-y-2 text-sm">
                        <li className="flex items-start gap-2">
                            <span className="font-bold">1.</span>
                            <span>Open this page in 2 tabs (Tab 1 and Tab 2)</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="font-bold">2.</span>
                            <span>Copy FCM token from Tab 2</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="font-bold">3.</span>
                            <span><strong>Minimize Tab 2 or switch to another app</strong></span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="font-bold">4.</span>
                            <span>From Tab 1, paste Tab 2's token and send notification</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="font-bold">5.</span>
                            <span>Notification will appear in system tray (like Facebook/Gmail)</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="font-bold">6.</span>
                            <span>Click the notification to open/focus the tab</span>
                        </li>
                    </ol>
                </div>
            </div>
        </div>
    );
};

export default NotificationComponent;