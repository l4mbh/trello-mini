const jwt = require('jsonwebtoken');
const admin = require('../config/firebase');

// Middleware to verify custom JWT
const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            token = req.headers.authorization.split(' ')[1];

            // Assuming we use a secret for custom JWTs
            // const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // If using Firebase ID Tokens:
            const decodedToken = await admin.auth().verifyIdToken(token);

            req.user = decodedToken;
            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

module.exports = { protect };
