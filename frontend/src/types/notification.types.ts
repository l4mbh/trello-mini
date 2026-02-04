export type NotificationType = 'invitation' | 'invitation_accepted' | 'invitation_declined' | 'board_update' | 'general';

export type ActionStatus = 'pending' | 'accepted' | 'declined' | null;

export interface NotificationData {
    boardId?: string;
    boardName?: string;
    senderId?: string;
    senderEmail?: string;
    memberId?: string;
    memberEmail?: string;
    [key: string]: any;
}

export interface Notification {
    id: string;
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    data: NotificationData;
    requiresAction: boolean;
    actionStatus: ActionStatus;
    isRead: boolean;
    createdAt: Date | string;
    readAt?: Date | string;
    actionAt?: Date | string;
}

export interface NotificationActionPayload {
    action: 'accept' | 'decline';
}

export interface UnreadCountResponse {
    count: number;
}
