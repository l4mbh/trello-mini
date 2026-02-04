const admin = require('../config/firebase');
const db = admin.firestore();

class Notification {
    static async create(notificationData) {
        const notification = {
            userId: notificationData.userId,
            type: notificationData.type,
            title: notificationData.title,
            message: notificationData.message,
            data: notificationData.data || {},
            requiresAction: notificationData.requiresAction || false,
            actionStatus: notificationData.requiresAction ? 'pending' : null,
            isRead: false,
            status: 'pending',
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        };

        const res = await db.collection('notifications').add(notification);
        return { id: res.id, ...notification, createdAt: new Date() };
    }

    static async findAllByUser(userId, options = {}) {
        const { limit = 50 } = options;

        const snapshot = await db.collection('notifications')
            .where('userId', '==', userId)
            .limit(limit)
            .get();

        if (snapshot.empty) {
            return [];
        }

        const notifications = [];
        snapshot.forEach(doc => {
            const data = doc.data();
            notifications.push({
                id: doc.id,
                ...data,
                createdAt: data.createdAt?.toDate?.() || data.createdAt || new Date()
            });
        });

        notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        return notifications;
    }

    static async findById(id) {
        const doc = await db.collection('notifications').doc(id).get();
        if (!doc.exists) {
            return null;
        }
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate?.() || data.createdAt
        };
    }

    static async markAsRead(id) {
        await db.collection('notifications').doc(id).update({
            isRead: true,
            readAt: admin.firestore.FieldValue.serverTimestamp()
        });
        return true;
    }

    static async markAllAsRead(userId) {
        const snapshot = await db.collection('notifications')
            .where('userId', '==', userId)
            .where('isRead', '==', false)
            .get();

        if (snapshot.empty) return true;

        const batch = db.batch();
        snapshot.forEach(doc => {
            batch.update(doc.ref, {
                isRead: true,
                readAt: admin.firestore.FieldValue.serverTimestamp()
            });
        });

        await batch.commit();
        return true;
    }

    static async updateActionStatus(id, status) {
        if (!['accepted', 'declined'].includes(status)) {
            throw new Error('Invalid action status');
        }

        await db.collection('notifications').doc(id).update({
            actionStatus: status,
            status: status,
            isRead: true,
            actionAt: admin.firestore.FieldValue.serverTimestamp()
        });

        const doc = await db.collection('notifications').doc(id).get();
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate?.() || data.createdAt
        };
    }

    static async delete(id) {
        await db.collection('notifications').doc(id).delete();
        return true;
    }

    static async getUnreadCount(userId) {
        const snapshot = await db.collection('notifications')
            .where('userId', '==', userId)
            .where('isRead', '==', false)
            .get();

        return snapshot.size;
    }
}

module.exports = Notification;
