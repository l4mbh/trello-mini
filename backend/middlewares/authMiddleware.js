const jwt = require('jsonwebtoken');
const admin = require('../config/firebase');

const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            token = req.headers.authorization.split(' ')[1];

            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'lambh@9982222');

            // Map the custom JWT 'id' to 'uid' to match typical Firebase structure 
            // and keep controllers compatible if they use req.user.uid
            req.user = {
                uid: decoded.id,
                email: decoded.email,
                ...decoded
            };

            next();
        } catch (error) {
            console.error('Auth Middleware Error:', error.message);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

module.exports = { protect };
