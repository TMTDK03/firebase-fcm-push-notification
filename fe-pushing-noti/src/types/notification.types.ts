export interface NotificationPayload {
  title: string;
  body: string;
  imageUrl?: string;
}

export interface NotificationRequest extends NotificationPayload {
  tokens: string | string[];
}

export interface FCMNotification {
  title?: string;
  body?: string;
  image?: string;
}

export interface MessagePayload {
  notification?: FCMNotification;
  data?: { [key: string]: string };
}