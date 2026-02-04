const Invitation = require('../models/invitationModel');
const Notification = require('../models/notificationModel');
const Board = require('../models/boardModel');
const User = require('../models/userModel');
const { sendBoardInviteEmail } = require('../utils/emailService');

const createInvitation = (io) => async (req, res) => {
    try {
        const { id: boardId } = req.params;
        const { memberId, emailMember } = req.body;
        const boardOwnerId = req.user.uid;

        const board = await Board.findById(boardId);
        if (!board) {
            return res.status(404).json({ success: false, message: 'Board not found' });
        }

        if (board.userId !== boardOwnerId) {
            return res.status(403).json({ success: false, message: 'Only board owner can invite' });
        }

        let targetUserId = memberId;
        let targetEmail = emailMember;

        if (!memberId && emailMember) {
            const user = await User.findByEmail(emailMember);
            if (!user) {
                return res.status(404).json({ success: false, message: 'User not found' });
            }
            targetUserId = user.id;
            targetEmail = user.email;
        }

        if (board.members && board.members.includes(targetUserId)) {
            return res.status(400).json({ success: false, message: 'User is already a member' });
        }

        const existingInvite = await Invitation.findByBoardAndMember(boardId, targetUserId);
        if (existingInvite) {
            return res.status(400).json({ success: false, message: 'Invitation already sent' });
        }

        const invitation = await Invitation.create({
            boardId,
            boardOwnerId,
            memberId: targetUserId,
            emailMember: targetEmail
        });

        const owner = await User.findById(boardOwnerId);

        const notification = await Notification.create({
            userId: targetUserId,
            type: 'invitation',
            title: 'Board Invitation',
            message: `${owner?.email} invited you to join "${board.name}"`,
            data: {
                inviteId: invitation.id,
                boardId,
                boardName: board.name,
                boardOwnerId,
                boardOwnerEmail: owner?.email
            },
            requiresAction: true
        });

        io.to(`user_${targetUserId}`).emit('notification', notification);

        if (targetEmail) {
            sendBoardInviteEmail(targetEmail, owner?.email, board.name);
        }

        res.status(200).json({
            success: true,
            inviteId: invitation.id,
            boardOwnerId,
            memberId: targetUserId,
            emailMember: targetEmail,
            status: 'pending'
        });
    } catch (error) {
        console.error('Error creating invitation:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const acceptInvitation = (io) => async (req, res) => {
    try {
        const { id: boardId } = req.params;
        const { inviteId, status, notificationId } = req.body;
        const memberId = req.user.uid;

        if (!['accepted', 'declined'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        const invitation = await Invitation.findById(inviteId);
        if (!invitation) {
            return res.status(404).json({ success: false, message: 'Invitation not found' });
        }

        if (invitation.memberId !== memberId) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        if (invitation.status !== 'pending') {
            return res.status(400).json({ success: false, message: 'Invitation already processed' });
        }

        await Invitation.updateStatus(inviteId, status);

        if (notificationId) {
            await Notification.updateActionStatus(notificationId, status);
        }

        if (status === 'accepted') {
            await Board.addMember(boardId, memberId);
        }


        const member = await User.findById(memberId);
        const board = await Board.findById(boardId);

        const responseNotification = await Notification.create({
            userId: invitation.boardOwnerId,
            type: status === 'accepted' ? 'invitation_accepted' : 'invitation_declined',
            title: status === 'accepted' ? 'Invitation Accepted' : 'Invitation Declined',
            message: status === 'accepted'
                ? `${member?.email} joined "${board?.name}"`
                : `${member?.email} declined "${board?.name}"`,
            data: {
                inviteId,
                boardId,
                memberId,
                memberEmail: member?.email
            },
            requiresAction: false
        });

        io.to(`user_${invitation.boardOwnerId}`).emit('notification', responseNotification);

        res.status(200).json({
            success: true,
            inviteId,
            boardId,
            memberId,
            status
        });
    } catch (error) {
        console.error('Error accepting invitation:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const getMyInvitations = async (req, res) => {
    try {
        const memberId = req.user.uid;
        const invitations = await Invitation.findPendingByMember(memberId);

        const enriched = await Promise.all(invitations.map(async (inv) => {
            const board = await Board.findById(inv.boardId);
            const owner = await User.findById(inv.boardOwnerId);
            return {
                inviteId: inv.id,
                boardId: inv.boardId,
                boardName: board?.name,
                boardOwnerId: inv.boardOwnerId,
                boardOwnerEmail: owner?.email,
                status: inv.status
            };
        }));

        res.status(200).json({ success: true, invitations: enriched });
    } catch (error) {
        console.error('Error fetching invitations:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = {
    createInvitation,
    acceptInvitation,
    getMyInvitations
};
