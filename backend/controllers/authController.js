const nodemailer = require('nodemailer');
const jwt = require('jsonwebtoken');
const admin = require('../config/firebase');
const User = require('../models/userModel');
const db = admin.firestore();

const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

exports.sendVerificationCode = async (req, res) => {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ error: 'Email is required' });
    }

    const code = generateCode();

    try {
        await db.collection('verificationCodes').doc(email).set({
            code,
            expiresAt: Date.now() + 10 * 60 * 1000
        });

        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
            try {
                await transporter.sendMail({
                    from: process.env.EMAIL_USER,
                    to: email,
                    subject: 'Your Verification Code',
                    text: `Your verification code is: ${code}`
                });
                res.status(200).json({ message: 'Verification code sent' });
            } catch (emailError) {
                console.error('Email sending failed (Invalid Credentials?):', emailError.message);
                res.status(200).json({ message: 'Verification code sent (fallback to console)', devCode: code });
            }
        } else {
            res.status(200).json({ message: 'Verification code sent (simulated in logs)', devCode: code });
        }
    } catch (error) {
        console.error('Send Code Error:', error);
        res.status(500).json({ error: 'Failed to send verification code' });
    }
};

exports.signup = async (req, res) => {
    const { email, verificationCode } = req.body;

    try {
        const doc = await db.collection('verificationCodes').doc(email).get();
        if (!doc.exists) {
            return res.status(400).json({ error: 'Verification code expired or invalid' });
        }

        const data = doc.data();
        if (data.code !== verificationCode) {
            return res.status(401).json({ error: 'Invalid verification code' });
        }

        if (Date.now() > data.expiresAt) {
            return res.status(400).json({ error: 'Verification code expired' });
        }

        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }

        const newUser = await User.create({ email });

        const accessToken = jwt.sign(
            { id: newUser.id, email: newUser.email },
            process.env.JWT_SECRET || 'lambh@9982222',
            { expiresIn: '1d' }
        );

        await db.collection('verificationCodes').doc(email).delete();

        res.status(201).json({ id: newUser.id, email: newUser.email, accessToken });
    } catch (error) {
        console.error('Signup Error:', error);
        res.status(500).json({ error: 'Signup failed' });
    }
};

exports.signin = async (req, res) => {
    const { email, verificationCode } = req.body;

    try {
        const doc = await db.collection('verificationCodes').doc(email).get();
        if (!doc.exists) {
            return res.status(400).json({ error: 'Verification code expired or invalid' });
        }

        const data = doc.data();
        if (data.code !== verificationCode) {
            return res.status(401).json({ error: 'Invalid verification code' });
        }

        if (Date.now() > data.expiresAt) {
            return res.status(400).json({ error: 'Verification code expired' });
        }

        const user = await User.findByEmail(email);
        if (!user) {
            return res.status(401).json({ error: 'User not found. Please sign up.' });
        }
        const accessToken = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET || 'lambh@9982222',
            { expiresIn: '1d' }
        );
        // otp code is deleted after use
        await db.collection('verificationCodes').doc(email).delete();

        res.status(200).json({ accessToken });
    } catch (error) {
        console.error('Signin Error:', error);
        res.status(500).json({ error: 'Signin failed' });
    }
};
