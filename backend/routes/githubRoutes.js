const express = require('express');
const router = express.Router();
const githubController = require('../controllers/githubController');
const { protect } = require('../middlewares/authMiddleware');

router.use(protect);

router.get('/connect', githubController.connectGithub);
router.post('/callback', githubController.callbackGithub);
router.post('/disconnect', githubController.disconnectGithub);

router.get('/search/repositories', githubController.searchRepositories);
router.get('/repos/:owner/:repo', githubController.getRepoDetails);
router.get('/repos/:owner/:repo/issues', githubController.getIssues);
router.get('/repos/:owner/:repo/pulls', githubController.getPullRequests);
router.get('/repos/:owner/:repo/commits', githubController.getCommits);
router.get('/repos/:owner/:repo/branches', githubController.getBranches);

module.exports = router;
