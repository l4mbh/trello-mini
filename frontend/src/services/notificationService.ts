import axios from 'axios';
import type { Notification, NotificationActionPayload, UnreadCountResponse } from '../types/notification.types';
import socketService from './socketService';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const NOTIFICATION_URL = `${API_URL}/notifications`;

const getAuthHeader = () => {
    const token = localStorage.getItem('accessToken');
    return { headers: { Authorization: `Bearer ${token}` } };
};

type NotificationCallback = (notification: Notification) => void;

class NotificationService {
    private listeners: NotificationCallback[] = [];
    private isSocketSetup = false;

    async getNotifications(options?: { limit?: number; includeRead?: boolean }): Promise<Notification[]> {
        const params = new URLSearchParams();
        if (options?.limit) params.append('limit', options.limit.toString());
        if (options?.includeRead !== undefined) params.append('includeRead', options.includeRead.toString());

        const url = params.toString() ? `${NOTIFICATION_URL}?${params}` : NOTIFICATION_URL;
        const response = await axios.get(url, getAuthHeader());
        return response.data;
    }

    async getUnreadCount(): Promise<number> {
        const response = await axios.get<UnreadCountResponse>(`${NOTIFICATION_URL}/unread-count`, getAuthHeader());
        return response.data.count;
    }

    async markAsRead(notificationId: string): Promise<void> {
        await axios.put(`${NOTIFICATION_URL}/${notificationId}/read`, {}, getAuthHeader());
    }

    async markAllAsRead(): Promise<void> {
        await axios.put(`${NOTIFICATION_URL}/mark-all-read`, {}, getAuthHeader());
    }

    async handleAction(notificationId: string, action: 'accept' | 'decline'): Promise<Notification> {
        const payload: NotificationActionPayload = { action };
        const response = await axios.post(
            `${NOTIFICATION_URL}/${notificationId}/action`,
            payload,
            getAuthHeader()
        );
        return response.data.notification;
    }

    async deleteNotification(notificationId: string): Promise<void> {
        await axios.delete(`${NOTIFICATION_URL}/${notificationId}`, getAuthHeader());
    }

    setupSocketListeners(): void {
        if (this.isSocketSetup) return;

        socketService.on('notification', (notification: Notification) => {
            console.log('Received real-time notification:', notification);
            this.notifyListeners(notification);
        });

        this.isSocketSetup = true;
    }

    cleanupSocketListeners(): void {
        socketService.off('notification');
        this.isSocketSetup = false;
        this.listeners = [];
    }

    subscribe(callback: NotificationCallback): () => void {
        this.listeners.push(callback);
        return () => {
            this.listeners = this.listeners.filter(cb => cb !== callback);
        };
    }

    private notifyListeners(notification: Notification): void {
        this.listeners.forEach(callback => {
            try {
                callback(notification);
            } catch (error) {
                console.error('Error in notification listener:', error);
            }
        });
    }

    getNotificationIcon(type: Notification['type']): string {
        switch (type) {
            case 'invitation': return '📩';
            case 'invitation_accepted': return '✅';
            case 'invitation_declined': return '❌';
            case 'board_update': return '📝';
            default: return '🔔';
        }
    }

    formatTime(date: Date | string): string {
        const now = new Date();
        const notificationDate = new Date(date);
        const diffMs = now.getTime() - notificationDate.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;

        return notificationDate.toLocaleDateString();
    }
}

export const notificationService = new NotificationService();
