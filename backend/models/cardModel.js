const admin = require('../config/firebase');
const db = admin.firestore();

class Card {
    static async create(cardData) {
        const res = await db.collection('cards').add({
            ...cardData,
            members: cardData.members || [],
            tasksCount: 0,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        });
        return { id: res.id, ...cardData, members: cardData.members || [], tasksCount: 0 };
    }

    static async findAllByBoard(boardId) {
        const cardsRef = db.collection('cards').where('boardId', '==', boardId);
        const snapshot = await cardsRef.get();
        if (snapshot.empty) {
            return [];
        }
        const cards = [];
        snapshot.forEach(doc => {
            cards.push({ id: doc.id, ...doc.data() });
        });
        return cards;
    }

    static async findById(id) {
        const doc = await db.collection('cards').doc(id).get();
        if (!doc.exists) {
            return null;
        }
        return { id: doc.id, ...doc.data() };
    }

    static async findByUser(boardId, userId) {
        const cardsRef = db.collection('cards')
            .where('boardId', '==', boardId)
            .where('members', 'array-contains', userId);
        const snapshot = await cardsRef.get();
        if (snapshot.empty) {
            return [];
        }
        const cards = [];
        snapshot.forEach(doc => {
            cards.push({ id: doc.id, ...doc.data() });
        });
        return cards;
    }

    static async update(id, updateData) {
        await db.collection('cards').doc(id).update({
            ...updateData,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });

        const doc = await db.collection('cards').doc(id).get();
        return { id: doc.id, ...doc.data() };
    }

    static async delete(id) {
        await db.collection('cards').doc(id).delete();
        return true;
    }

    static async addMember(cardId, userId) {
        await db.collection('cards').doc(cardId).update({
            members: admin.firestore.FieldValue.arrayUnion(userId)
        });
        return true;
    }
}

module.exports = Card;
