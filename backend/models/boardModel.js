const admin = require('../config/firebase');
const db = admin.firestore();

class Board {
    static async create(boardData) {
        const res = await db.collection('boards').add({
            ...boardData,
            members: [boardData.userId], // creator as first member
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        });
        return { id: res.id, ...boardData, members: [boardData.userId] };
    }

    static async findAllByUser(userId) {
        // get boards where 'members' array contains the userId
        const boardsRef = db.collection('boards').where('members', 'array-contains', userId);
        const snapshot = await boardsRef.get();
        if (snapshot.empty) {
            return [];
        }
        const boards = [];
        snapshot.forEach(doc => {
            boards.push({ id: doc.id, ...doc.data() });
        });
        return boards;
    }

    static async findById(id) {
        const doc = await db.collection('boards').doc(id).get();
        if (!doc.exists) {
            return null;
        }
        return { id: doc.id, ...doc.data() };
    }

    static async update(id, updateData) {
        await db.collection('boards').doc(id).update({
            ...updateData,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });

        const doc = await db.collection('boards').doc(id).get();
        return { id: doc.id, ...doc.data() };
    }

    static async delete(id) {
        await db.collection('boards').doc(id).delete();
        return true;
    }

    static async addMember(boardId, userId) {
        await db.collection('boards').doc(boardId).update({
            members: admin.firestore.FieldValue.arrayUnion(userId)
        });
        return true;
    }

    static async isMember(boardId, userId) {
        const board = await this.findById(boardId);
        if (!board) {
            return false;
        }
        return board.members && board.members.includes(userId);
    }

    static async removeMember(boardId, userId) {
        await db.collection('boards').doc(boardId).update({
            members: admin.firestore.FieldValue.arrayRemove(userId)
        });
        return true;
    }
}

module.exports = Board;
