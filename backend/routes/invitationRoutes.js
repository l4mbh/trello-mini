const express = require('express');
const { protect } = require('../middlewares/authMiddleware');
const invitationController = require('../controllers/invitationController');

const createInvitationRoutes = (io) => {
    const router = express.Router();

    router.post('/:id/invite', protect, invitationController.createInvitation(io));
    router.post('/:id/invite/accept', protect, invitationController.acceptInvitation(io));
    router.get('/invitations', protect, invitationController.getMyInvitations);

    return router;
};

module.exports = createInvitationRoutes;
