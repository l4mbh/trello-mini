const admin = require('../config/firebase');
const db = admin.firestore();

class Task {
    static async create(taskData) {
        const res = await db.collection('tasks').add({
            ...taskData,
            assignedMembers: taskData.assignedMembers || [],
            status: taskData.status || 'todo',
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        return {
            id: res.id,
            ...taskData,
            assignedMembers: taskData.assignedMembers || [],
            status: taskData.status || 'todo'
        };
    }

    static async findAllByCard(cardId) {
        const tasksRef = db.collection('tasks').where('cardId', '==', cardId);
        const snapshot = await tasksRef.get();
        if (snapshot.empty) {
            return [];
        }
        const tasks = [];
        snapshot.forEach(doc => {
            tasks.push({ id: doc.id, ...doc.data() });
        });
        return tasks;
    }

    static async findById(id) {
        const doc = await db.collection('tasks').doc(id).get();
        if (!doc.exists) {
            return null;
        }
        return { id: doc.id, ...doc.data() };
    }

    static async update(id, updateData) {
        await db.collection('tasks').doc(id).update({
            ...updateData,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });

        const doc = await db.collection('tasks').doc(id).get();
        return { id: doc.id, ...doc.data() };
    }

    static async delete(id) {
        await db.collection('tasks').doc(id).delete();
        return true;
    }

    static async assignMember(taskId, memberId) {
        await db.collection('tasks').doc(taskId).update({
            assignedMembers: admin.firestore.FieldValue.arrayUnion(memberId)
        });
        return true;
    }

    static async unassignMember(taskId, memberId) {
        await db.collection('tasks').doc(taskId).update({
            assignedMembers: admin.firestore.FieldValue.arrayRemove(memberId)
        });
        return true;
    }

    static async getAssignedMembers(taskId) {
        const task = await this.findById(taskId);
        if (!task) {
            return [];
        }
        return task.assignedMembers || [];
    }

    // Comments sub-collection methods
    static async addComment(taskId, commentData) {
        const res = await db.collection('tasks').doc(taskId).collection('comments').add({
            ...commentData,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        });
        return { id: res.id, ...commentData };
    }

    static async getComments(taskId) {
        const commentsRef = db.collection('tasks').doc(taskId).collection('comments')
            .orderBy('createdAt', 'asc');
        const snapshot = await commentsRef.get();
        if (snapshot.empty) {
            return [];
        }
        const comments = [];
        snapshot.forEach(doc => {
            comments.push({ id: doc.id, ...doc.data() });
        });
        return comments;
    }
}

module.exports = Task;
