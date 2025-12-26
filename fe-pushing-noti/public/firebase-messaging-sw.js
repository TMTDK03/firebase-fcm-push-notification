importScripts(
  "https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js"
);
importScripts(
  "https://www.gstatic.com/firebasejs/10.7.0/firebase-messaging-compat.js"
);

firebase.initializeApp({
  apiKey: "AIzaSyBuIOe1TRl7IpG_QsobDUINZ4C0X4vXyDE",
  authDomain: "fir-pushing-noti.firebaseapp.com",
  projectId: "fir-pushing-noti",
  storageBucket: "fir-pushing-noti.firebasestorage.app",
  messagingSenderId: "469449465000",
  appId: "1:469449465000:web:c85d6a8a394f1cd368b69d",
  measurementId: "G-RCZC6FTQY3",
});

const messaging = firebase.messaging();

// messaging.onBackgroundMessage((payload) => {
//   console.log("[SW] Background message received:", payload);

//   // Extract data
//   const notificationTitle = payload.data?.title || "New Notification";
//   const notificationBody = payload.data?.body || "";
//   const notificationImage = payload.data?.imageUrl || "/vite.svg";

//   // Notification options
//   const notificationOptions = {
//     body: notificationBody,
//     icon: notificationImage,
//     badge: "/vite.svg",
//     tag: "notification-" + Date.now(), // Unique ID
//     requireInteraction: true, // ← Giữ notification cho đến khi user click
//     silent: false,
//     vibrate: [200, 100, 200, 100, 200],
//     timestamp: Date.now(),
//     data: {
//       url: "/", // URL để mở khi click
//       timestamp: Date.now(),
//       ...payload.data,
//     },
//     actions: [
//       {
//         action: "open",
//         title: "View",
//         icon: "/vite.svg",
//       },
//       {
//         action: "close",
//         title: "Dismiss",
//         icon: "/vite.svg",
//       },
//     ],
//   };

//   console.log("[SW] 🔔 Showing notification:", notificationTitle);

//   // Show notification
//   return self.registration.showNotification(
//     notificationTitle,
//     notificationOptions
//   );
// });

// Xử lý khi click vào notification
self.addEventListener("notificationclick", (event) => {
  console.log("[SW] 🖱️ Notification clicked:", event.action);

  event.notification.close();

  // Handle action buttons
  if (event.action === "close") {
    console.log("[SW] ❌ User dismissed notification");
    return;
  }

  // Open or focus window
  event.waitUntil(
    clients
      .matchAll({
        type: "window",
        includeUncontrolled: true,
      })
      .then((clientList) => {
        console.log("[SW] 👥 Found", clientList.length, "clients");

        // Check if there's already a window open
        for (const client of clientList) {
          if (client.url.includes(self.location.origin) && "focus" in client) {
            console.log("[SW] ✅ Focusing existing window");
            return client.focus().then((client) => {
              // Send message to client to update UI
              if ("postMessage" in client) {
                client.postMessage({
                  type: "NOTIFICATION_CLICKED",
                  data: event.notification.data,
                });
              }
              return client;
            });
          }
        }

        // If no window is open, open a new one
        if (clients.openWindow) {
          console.log("[SW] 🆕 Opening new window");
          return clients.openWindow("/");
        }
      })
  );
});

// Xử lý khi notification bị close
self.addEventListener("notificationclose", (event) => {
  console.log("[SW] 🔕 Notification closed:", event.notification.tag);

  // Optional: Track notification close event
  event.waitUntil(Promise.resolve());
});

// Service Worker lifecycle events
self.addEventListener("install", (event) => {
  console.log("[SW] ⚙️ Service Worker installing...");
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  console.log("[SW] ✅ Service Worker activated");
  event.waitUntil(self.clients.claim());
});

// Listen for messages from clients
self.addEventListener("message", (event) => {
  console.log("[SW] 📨 Message from client:", event.data);

  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

// Handle push events (for web push)
self.addEventListener("push", (event) => {
  console.log("[SW] 📬 Push event received");

  if (event.data) {
    const data = event.data.json();
    console.log("[SW] Push data:", data);

    const title = data.data?.title || data.data?.title || "New Message";
    const options = {
      body: data.data?.body || data.data?.body || "",
      icon: data.data?.icon || data.data?.imageUrl || "/vite.svg",
      badge: "/vite.svg",
      tag: "push-" + Date.now(),
      requireInteraction: true,
      data: data.data || {},
    };

    event.waitUntil(self.registration.showNotification(title, options));
  }
});
