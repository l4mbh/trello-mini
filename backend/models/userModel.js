const admin = require('../config/firebase');
const db = admin.firestore();

class User {
    static async findById(id) {
        const doc = await db.collection('users').doc(id).get();
        if (!doc.exists) {
            return null;
        }
        return { id: doc.id, ...doc.data() };
    }

    static async findByEmail(email) {
        const userRef = db.collection('users').where('email', '==', email);
        const snapshot = await userRef.get();
        if (snapshot.empty) {
            return null;
        }
        let user = null;
        snapshot.forEach(doc => {
            user = { id: doc.id, ...doc.data() };
        });
        return user;
    }

    static async create(userData) {
        const res = await db.collection('users').add({
            ...userData,
            isVerified: true,
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        });
        return { id: res.id, ...userData, isVerified: true };
    }

    static async update(id, userData) {
        await db.collection('users').doc(id).update(userData);
        return { id, ...userData };
    }
}

module.exports = User;
