const admin = require('../config/firebase');
const db = admin.firestore();

class Invitation {
    static async create(data) {
        const invitation = {
            boardId: data.boardId,
            boardOwnerId: data.boardOwnerId,
            memberId: data.memberId,
            emailMember: data.emailMember || null,
            status: 'pending',
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        };

        const res = await db.collection('invitations').add(invitation);
        return { id: res.id, ...invitation, createdAt: new Date() };
    }

    static async findById(id) {
        const doc = await db.collection('invitations').doc(id).get();
        if (!doc.exists) return null;
        return { id: doc.id, ...doc.data() };
    }

    static async findByBoardAndMember(boardId, memberId) {
        const snapshot = await db.collection('invitations')
            .where('boardId', '==', boardId)
            .where('memberId', '==', memberId)
            .where('status', '==', 'pending')
            .limit(1)
            .get();

        if (snapshot.empty) return null;
        const doc = snapshot.docs[0];
        return { id: doc.id, ...doc.data() };
    }

    static async updateStatus(id, status) {
        if (!['accepted', 'declined'].includes(status)) {
            throw new Error('Invalid status');
        }

        await db.collection('invitations').doc(id).update({
            status: status,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });

        const doc = await db.collection('invitations').doc(id).get();
        return { id: doc.id, ...doc.data() };
    }

    static async findAllByMember(memberId) {
        const snapshot = await db.collection('invitations')
            .where('memberId', '==', memberId)
            .get();

        const invitations = [];
        snapshot.forEach(doc => invitations.push({ id: doc.id, ...doc.data() }));
        return invitations;
    }

    static async findPendingByMember(memberId) {
        const snapshot = await db.collection('invitations')
            .where('memberId', '==', memberId)
            .where('status', '==', 'pending')
            .get();

        const invitations = [];
        snapshot.forEach(doc => invitations.push({ id: doc.id, ...doc.data() }));
        return invitations;
    }
}

module.exports = Invitation;
