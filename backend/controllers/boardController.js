const Board = require('../models/boardModel');
const User = require('../models/userModel');
const { createNotification } = require('./notificationController');
const { sendBoardInviteEmail } = require('../utils/emailService');

const createBoard = async (req, res) => {
    try {
        const { name, description } = req.body;
        const userId = req.user.uid;

        if (!name) {
            return res.status(400).json({ message: 'Name is required' });
        }

        const newBoard = await Board.create({
            name,
            description,
            userId
        });

        res.status(201).json(newBoard);
    } catch (error) {
        console.error('Error creating board:', error);
        res.status(500).json({ message: 'Server error creating board' });
    }
};

const getBoards = async (req, res) => {
    try {
        const userId = req.user.uid;
        const boards = await Board.findAllByUser(userId);
        res.status(200).json(boards);
    } catch (error) {
        console.error('Error fetching boards:', error);
        res.status(500).json({ message: 'Server error fetching boards' });
    }
};

const getBoardById = async (req, res) => {
    try {
        const { id } = req.params;
        let board = await Board.findById(id);

        if (!board) {
            return res.status(404).json({ message: 'Board not found' });
        }

        const members = board.members || [board.userId];
        if (!members.includes(req.user.uid)) {
            return res.status(403).json({ message: 'Not authorized to view this board' });
        }

        const memberDetails = await Promise.all(members.map(async (memberId) => {
            const user = await User.findById(memberId);
            return user ? { id: user.id, email: user.email } : { id: memberId, email: 'Unknown' };
        }));

        res.status(200).json({ ...board, members: memberDetails });
    } catch (error) {
        console.error('Error fetching board:', error);
        res.status(500).json({ message: 'Server error fetching board' });
    }
};

const updateBoard = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body;

        const board = await Board.findById(id);

        if (!board) {
            return res.status(404).json({ message: 'Board not found' });
        }

        if (board.userId !== req.user.uid) {
            return res.status(403).json({ message: 'Only board owner can update board details' });
        }

        const updatedBoard = await Board.update(id, { name, description });
        res.status(200).json(updatedBoard);
    } catch (error) {
        console.error('Error updating board:', error);
        res.status(500).json({ message: 'Server error updating board' });
    }
};

const deleteBoard = async (req, res) => {
    try {
        const { id } = req.params;

        const board = await Board.findById(id);

        if (!board) {
            return res.status(404).json({ message: 'Board not found' });
        }

        if (board.userId !== req.user.uid) {
            return res.status(403).json({ message: 'Only board owner can delete the board' });
        }

        await Board.delete(id);
        res.status(204).send();
    } catch (error) {
        console.error('Error deleting board:', error);
        res.status(500).json({ message: 'Server error deleting board' });
    }
};

const inviteMember = async (req, res) => {
    try {
        const { id } = req.params;
        const { email } = req.body;
        const io = req.app.get('io');

        if (!email) {
            return res.status(400).json({ message: 'User email is required' });
        }

        const board = await Board.findById(id);
        if (!board) {
            return res.status(404).json({ message: 'Board not found' });
        }

        if (board.userId !== req.user.uid) {
            return res.status(403).json({ message: 'Only board owner can invite members' });
        }

        const userToInvite = await User.findByEmail(email);
        if (!userToInvite) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (board.members && board.members.includes(userToInvite.id)) {
            return res.status(400).json({ message: 'User is already a member of this board' });
        }

        const inviter = await User.findById(req.user.uid);

        const notification = await createNotification({
            userId: userToInvite.id,
            type: 'board_invite',
            title: 'Board Invitation',
            message: `${inviter?.email || 'Someone'} invited you to join board "${board.name}"`,
            data: {
                boardId: id,
                boardName: board.name,
                senderId: req.user.uid,
                senderEmail: inviter?.email
            },
            requiresAction: true
        }, io);

        sendBoardInviteEmail(email, inviter?.email, board.name, id);

        res.status(200).json({
            message: 'Invitation sent successfully',
            invitedUserId: userToInvite.id,
            notificationId: notification.id
        });
    } catch (error) {
        console.error('Error inviting member:', error);
        res.status(500).json({ message: 'Server error inviting member' });
    }
};

module.exports = {
    createBoard,
    getBoards,
    getBoardById,
    updateBoard,
    deleteBoard,
    inviteMember
};
