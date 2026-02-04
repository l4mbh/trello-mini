const Notification = require('../models/notificationModel');
const Board = require('../models/boardModel');
const User = require('../models/userModel');

const getNotifications = async (req, res) => {
    try {
        const userId = req.user.uid;
        const { limit, includeRead } = req.query;

        const notifications = await Notification.findAllByUser(userId, {
            limit: limit ? parseInt(limit) : 50,
            includeRead: includeRead !== 'false'
        });

        res.status(200).json(notifications);
    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({ message: 'Server error fetching notifications' });
    }
};

const getUnreadCount = async (req, res) => {
    try {
        const userId = req.user.uid;
        const count = await Notification.getUnreadCount(userId);
        res.status(200).json({ count });
    } catch (error) {
        console.error('Error fetching unread count:', error);
        res.status(500).json({ message: 'Server error fetching unread count' });
    }
};

const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.uid;

        const notification = await Notification.findById(id);
        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        if (notification.userId !== userId) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        await Notification.markAsRead(id);
        res.status(200).json({ message: 'Notification marked as read' });
    } catch (error) {
        console.error('Error marking notification as read:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const markAllAsRead = async (req, res) => {
    try {
        const userId = req.user.uid;
        await Notification.markAllAsRead(userId);
        res.status(200).json({ message: 'All notifications marked as read' });
    } catch (error) {
        console.error('Error marking all notifications as read:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const handleNotificationAction = (io) => async (req, res) => {
    try {
        const { id } = req.params;
        const { action } = req.body;
        const userId = req.user.uid;

        if (!['accept', 'decline'].includes(action)) {
            return res.status(400).json({ message: 'Invalid action. Must be "accept" or "decline"' });
        }

        const notification = await Notification.findById(id);
        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        if (notification.userId !== userId) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (!notification.requiresAction) {
            return res.status(400).json({ message: 'This notification does not require action' });
        }

        if (notification.actionStatus !== 'pending') {
            return res.status(400).json({ message: 'Action already taken on this notification' });
        }

        const actionStatus = action === 'accept' ? 'accepted' : 'declined';

        if (notification.type === 'board_invite') {
            const boardId = notification.data?.boardId;
            if (boardId) {
                const board = await Board.findById(boardId);
                const currentUser = await User.findById(userId);

                if (action === 'accept') {
                    await Board.addMember(boardId, userId);
                }

                if (board && board.userId) {
                    const responseNotification = await Notification.create({
                        userId: board.userId,
                        type: action === 'accept' ? 'member_joined' : 'invite_declined',
                        title: action === 'accept' ? 'Invite Accepted' : 'Invite Declined',
                        message: action === 'accept'
                            ? `${currentUser?.email || 'A user'} joined "${board.name}"`
                            : `${currentUser?.email || 'A user'} declined to join "${board.name}"`,
                        data: { boardId, memberId: userId, memberEmail: currentUser?.email },
                        requiresAction: false
                    });

                    console.log('Sending notification to user:', board.userId);
                    io.to(`user_${board.userId}`).emit('notification', responseNotification);
                }
            }
        }

        const updatedNotification = await Notification.updateActionStatus(id, actionStatus);

        res.status(200).json({
            message: `Notification ${actionStatus}`,
            notification: updatedNotification
        });
    } catch (error) {
        console.error('Error handling notification action:', error);
        res.status(500).json({ message: 'Server error handling action' });
    }
};

const deleteNotification = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.uid;

        const notification = await Notification.findById(id);
        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        if (notification.userId !== userId) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        await Notification.delete(id);
        res.status(204).send();
    } catch (error) {
        console.error('Error deleting notification:', error);
        res.status(500).json({ message: 'Server error deleting notification' });
    }
};

const createNotification = async (notificationData, io) => {
    try {
        const notification = await Notification.create(notificationData);

        if (io) {
            io.to(`user_${notificationData.userId}`).emit('notification', notification);
        }

        return notification;
    } catch (error) {
        console.error('Error creating notification:', error);
        throw error;
    }
};

module.exports = {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    handleNotificationAction,
    deleteNotification,
    createNotification
};
