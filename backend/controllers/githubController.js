const axios = require('axios');
const User = require('../models/userModel');

const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;

const connectGithub = (req, res) => {
    const redirectUri = `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&scope=read:user`;
    res.json({ url: redirectUri });
};

const callbackGithub = async (req, res) => {
    const { code } = req.body;
    const userId = req.user.id || req.user.uid; // Handle both id and uid

    if (!code) {
        return res.status(400).json({ message: 'Authorization code is required' });
    }

    try {
        console.log('Exchanging GitHub code for token...');
        // Exchange code for access token
        const tokenResponse = await axios.post('https://github.com/login/oauth/access_token', {
            client_id: GITHUB_CLIENT_ID,
            client_secret: GITHUB_CLIENT_SECRET,
            code
        }, {
            headers: { Accept: 'application/json' }
        });

        const accessToken = tokenResponse.data.access_token;

        if (!accessToken) {
            console.error('GitHub Token Exchange Failed:', tokenResponse.data);
            return res.status(400).json({ message: 'Failed to obtain access token from GitHub', error: tokenResponse.data });
        }

        console.log('Fetching GitHub user info...');
        // Fetch user info from GitHub
        const userResponse = await axios.get('https://api.github.com/user', {
            headers: { Authorization: `token ${accessToken}` }
        });

        const githubUser = userResponse.data;
        console.log('GitHub User fetched:', githubUser.login);

        // update user in Firestore
        const updates = {
            github_integration: {
                is_connected: true,
                github_username: githubUser.login,
                github_id: githubUser.id,
                access_token: accessToken,
                updated_at: new Date()
            }
        };

        if (!userId) {
            throw new Error('User ID not found in request');
        }

        await User.update(userId, updates);

        res.json({ success: true, message: 'GitHub connected successfully', githubUser: updates.github_integration });

    } catch (error) {
        console.error('GitHub callback error:', error.response?.data || error.message);
        res.status(500).json({ message: 'Server error during GitHub connection', error: error.response?.data || error.message });
    }
};

const disconnectGithub = async (req, res) => {
    const userId = req.user.id || req.user.uid;

    try {
        // Remove github_integration field
        // Firestore update to delete a field: admin.firestore.FieldValue.delete()
        // But our User.update just calls doc.update(data).
        // We need to import admin to use FieldValue.delete() or pass it a specific way.
        // It's safer to just set is_connected: false and clear the token if we want to keep history,
        // or actually delete the field.
        // Let's retry importing admin in this file to use FieldValue.delete().

        // For now, let's just set is_connected to false and nullify the token to keep it simple and safe
        // without direct dependency on firebase-admin in controller if possible, 
        // OR we can just pass { github_integration: admin.firestore.FieldValue.delete() } if we had admin.

        // Let's modify User model to support field deletion if needed, but for now, 
        // updating to null or empty object is often easier.
        // Let's stick to updating the status.

        const updates = {
            github_integration: {
                is_connected: false,
                updated_at: new Date()
            }
        };

        await User.update(userId, updates);
        res.json({ success: true, message: 'GitHub disconnected successfully' });

    } catch (error) {
        console.error('GitHub disconnect error:', error);
        res.status(500).json({ message: 'Server error during GitHub disconnection' });
    }
};

module.exports = {
    connectGithub,
    callbackGithub,
    disconnectGithub
};
