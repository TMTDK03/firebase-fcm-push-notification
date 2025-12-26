import axios from 'axios';
import type { NotificationRequest } from '../types/notification.types';

const API_URL = import.meta.env.VITE_BE_BASE_URL;

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Thêm interceptor để đảm bảo header luôn được set
axiosInstance.interceptors.request.use((config) => {
  config.headers['Content-Type'] = 'application/json';
  return config;
});

export const sendNotification = async (request: NotificationRequest) => {
  try {
    const response = await axiosInstance.post('/notifications/send', request);
    return response.data;
  } catch (error) {
    console.error('Error sending notification:', error);
    throw error;
  }
};

export const sendToMultiple = async (
  tokens: string[],
  title: string,
  body: string,
  imageUrl?: string
) => {
  try {
    const response = await axiosInstance.post(
      '/notifications/send-multiple',
      { tokens, title, body, imageUrl }
    );
    return response.data;
  } catch (error) {
    console.error('Error sending notifications:', error);
    throw error;
  }
};