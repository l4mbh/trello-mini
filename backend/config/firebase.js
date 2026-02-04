const admin = require('firebase-admin');
const dotenv = require('dotenv');

dotenv.config();

// Initialize Firebase Admin
// You should set FIREBASE_SERVICE_ACCOUNT_KEY in your .env file
// which serves the path to your serviceAccountKey.json or base64 encoded string

// For now we will setup a placeholder initialization that anticipates the environment variable
// or standard application default credentials if hosted on GCP/Firebase Hosting

try {
    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
        const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });
        console.log('Firebase initialized with service account');
    } else {
        admin.initializeApp(); // Fallback to Application Default Credentials
        console.log('Firebase initialized with default credentials');
    }
} catch (error) {
    console.error('Firebase initialization error:', error.message);
}

module.exports = admin;
