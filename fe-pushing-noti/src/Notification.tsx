import { getToken } from "firebase/messaging";
import { messaging } from "./firebase-config";

export const requestPermissionAndGetToken = async () => {
  const permission = await Notification.requestPermission();

  if (permission !== "granted") {
    alert("Bạn cần cho phép notification");
    return null;
  }

  const token = await getToken(messaging, {
    vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
  });

  console.log("FCM Token:", token);
  return token;
};
