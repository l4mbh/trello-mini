const admin = require('../config/firebase');
const db = admin.firestore();
const { convertTimestamps, docToObject } = require('../utils/firebaseHelpers');

class Task {
    static async create(taskData) {
        // Get all tasks in card to find max position
        // We fetch all because we can't do where+orderBy without composite index
        const snapshot = await db.collection('tasks')
            .where('cardId', '==', taskData.cardId)
            .get();

        let maxPosition = 0;
        snapshot.forEach(doc => {
            const pos = doc.data().position || 0;
            if (pos > maxPosition) maxPosition = pos;
        });

        const res = await db.collection('tasks').add({
            ...taskData,
            assignedMembers: taskData.assignedMembers || [],
            status: taskData.status || 'todo',
            position: maxPosition + 65536,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            attachments: taskData.attachments || [],
            githubAttachments: taskData.githubAttachments || [],
            dueDate: taskData.dueDate || null,
        });
        return {
            id: res.id,
            ...taskData,
            assignedMembers: taskData.assignedMembers || [],
            status: taskData.status || 'todo',
            position: maxPosition + 65536,
            attachments: taskData.attachments || [],
            githubAttachments: taskData.githubAttachments || [],
            dueDate: taskData.dueDate || null,
        };
    }

    static async findAllByCard(cardId) {
        const tasksRef = db.collection('tasks')
            .where('cardId', '==', cardId);
        // .orderBy('position', 'asc'); // Removed to avoid index require
        const snapshot = await tasksRef.get();
        if (snapshot.empty) {
            return [];
        }
        const tasks = [];
        snapshot.forEach(doc => {
            tasks.push(docToObject(doc));
        });

        // Sort in memory
        tasks.sort((a, b) => (a.position || 0) - (b.position || 0));

        return tasks;
    }

    static async findById(id) {
        const doc = await db.collection('tasks').doc(id).get();
        return docToObject(doc);
    }

    static async update(id, updateData) {
        await db.collection('tasks').doc(id).update({
            ...updateData,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });

        const doc = await db.collection('tasks').doc(id).get();
        return docToObject(doc);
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

    static async updatePositions(updates) {
        const batch = db.batch();
        updates.forEach(({ id, position, cardId, status }) => {
            const ref = db.collection('tasks').doc(id);
            const updateData = {
                position,
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            };
            if (cardId) updateData.cardId = cardId;
            if (status) updateData.status = status;
            batch.update(ref, updateData);
        });
        await batch.commit();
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

    static async addGithubAttachment(taskId, attachment) {
        await db.collection('tasks').doc(taskId).update({
            githubAttachments: admin.firestore.FieldValue.arrayUnion(attachment),
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });

        const doc = await db.collection('tasks').doc(taskId).get();
        return docToObject(doc);
    }

    static async removeGithubAttachment(taskId, attachment) {
        await db.collection('tasks').doc(taskId).update({
            githubAttachments: admin.firestore.FieldValue.arrayRemove(attachment),
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });

        const doc = await db.collection('tasks').doc(taskId).get();
        return docToObject(doc);
    }


}

module.exports = Task;
