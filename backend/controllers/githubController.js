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



const getGithubToken = async (userId) => {
    const user = await User.findById(userId);
    if (!user || !user.github_integration || !user.github_integration.is_connected || !user.github_integration.access_token) {
        throw new Error('GitHub not connected');
    }
    return user.github_integration.access_token;
};

const searchRepositories = async (req, res) => {
    try {
        const { q } = req.query;
        const accessToken = await getGithubToken(req.user.id || req.user.uid);

        const response = await axios.get('https://api.github.com/search/repositories', {
            params: { q },
            headers: { Authorization: `token ${accessToken}` }
        });

        res.json(response.data);
    } catch (error) {
        console.error('GitHub search error:', error.response?.data || error.message);
        res.status(error.response?.status || 500).json({ message: 'Failed to search repositories' });
    }
};

const getRepoDetails = async (req, res) => {
    try {
        const { owner, repo } = req.params;
        const accessToken = await getGithubToken(req.user.id || req.user.uid);

        const response = await axios.get(`https://api.github.com/repos/${owner}/${repo}`, {
            headers: { Authorization: `token ${accessToken}` }
        });

        res.json(response.data);
    } catch (error) {
        console.error('GitHub repo details error:', error.response?.data || error.message);
        res.status(error.response?.status || 500).json({ message: 'Failed to get repo details' });
    }
};

const getIssues = async (req, res) => {
    try {
        const { owner, repo } = req.params;
        const { page = 1, per_page = 20 } = req.query;
        const accessToken = await getGithubToken(req.user.id || req.user.uid);

        const response = await axios.get(`https://api.github.com/repos/${owner}/${repo}/issues`, {
            params: { page, per_page, state: 'all' },
            headers: { Authorization: `token ${accessToken}` }
        });

        res.json(response.data);
    } catch (error) {
        console.error('GitHub issues error:', error.response?.data || error.message);
        res.status(error.response?.status || 500).json({ message: 'Failed to get issues' });
    }
};

const getPullRequests = async (req, res) => {
    try {
        const { owner, repo } = req.params;
        const { page = 1, per_page = 20 } = req.query;
        const accessToken = await getGithubToken(req.user.id || req.user.uid);

        const response = await axios.get(`https://api.github.com/repos/${owner}/${repo}/pulls`, {
            params: { page, per_page, state: 'all' },
            headers: { Authorization: `token ${accessToken}` }
        });

        res.json(response.data);
    } catch (error) {
        console.error('GitHub PRs error:', error.response?.data || error.message);
        res.status(error.response?.status || 500).json({ message: 'Failed to get pull requests' });
    }
};

const getCommits = async (req, res) => {
    try {
        const { owner, repo } = req.params;
        const { page = 1, per_page = 20 } = req.query;
        const accessToken = await getGithubToken(req.user.id || req.user.uid);

        const response = await axios.get(`https://api.github.com/repos/${owner}/${repo}/commits`, {
            params: { page, per_page },
            headers: { Authorization: `token ${accessToken}` }
        });

        res.json(response.data);
    } catch (error) {
        console.error('GitHub commits error:', error.response?.data || error.message);
        res.status(error.response?.status || 500).json({ message: 'Failed to get commits' });
    }
};

const getBranches = async (req, res) => {
    try {
        const { owner, repo } = req.params;
        const accessToken = await getGithubToken(req.user.id || req.user.uid);

        const response = await axios.get(`https://api.github.com/repos/${owner}/${repo}/branches`, {
            headers: { Authorization: `token ${accessToken}` }
        });

        res.json(response.data);
    } catch (error) {
        console.error('GitHub branches error:', error.response?.data || error.message);
        res.status(error.response?.status || 500).json({ message: 'Failed to get branches' });
    }
};

module.exports = {
    connectGithub,
    callbackGithub,
    disconnectGithub,
    searchRepositories,
    getRepoDetails,
    getIssues,
    getPullRequests,
    getCommits,
    getBranches
};
