const express = require('express');
const router = express.Router();
const githubController = require('../controllers/githubController');
const { protect } = require('../middlewares/authMiddleware');

router.use(protect);

// Protect these routes with authMiddleware to ensure we have req.user.userId
router.get('/connect', githubController.connectGithub);
router.post('/callback', githubController.callbackGithub);
router.post('/disconnect', githubController.disconnectGithub);

module.exports = router;
