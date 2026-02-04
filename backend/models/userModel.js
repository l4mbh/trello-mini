const admin = require('../config/firebase');
const db = admin.firestore();

class User {
    constructor(email) {
        this.email = email;
        this.createdAt = new Date();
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
}

module.exports = User;
