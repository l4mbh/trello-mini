const express = require('express');
const { protect } = require('../middlewares/authMiddleware');
const {
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    handleNotificationAction,
    deleteNotification
} = require('../controllers/notificationController');

const createNotificationRoutes = (io) => {
    const router = express.Router();

    router.use(protect);

    router.get('/', getNotifications);
    router.get('/unread-count', getUnreadCount);
    router.put('/mark-all-read', markAllAsRead);
    router.put('/:id/read', markAsRead);
    router.post('/:id/action', handleNotificationAction(io));
    router.delete('/:id', deleteNotification);

    return router;
};

module.exports = createNotificationRoutes;
