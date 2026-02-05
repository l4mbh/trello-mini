const Card = require('../models/cardModel');
const Board = require('../models/boardModel');

const createCard = async (req, res) => {
    try {
        const { boardId } = req.params;
        const { name, description } = req.body;
        const userId = req.user.uid;

        if (!name) {
            return res.status(400).json({ message: 'Name is required' });
        }

        // Check if board exists and user is a member
        const board = await Board.findById(boardId);
        if (!board) {
            return res.status(404).json({ message: 'Board not found' });
        }

        const members = board.members || [board.userId];
        if (!members.includes(userId)) {
            return res.status(403).json({ message: 'You are not a member of this board' });
        }

        const newCard = await Card.create({
            boardId,
            name,
            description,
            userId
        });

        res.status(201).json(newCard);
    } catch (error) {
        console.error('Error creating card:', error);
        res.status(500).json({ message: 'Server error creating card' });
    }
};

const getCards = async (req, res) => {
    try {
        const { boardId } = req.params;
        const userId = req.user.uid;

        // Check if board exists and user is a member
        const board = await Board.findById(boardId);
        if (!board) {
            return res.status(404).json({ message: 'Board not found' });
        }

        const members = board.members || [board.userId];
        if (!members.includes(userId)) {
            return res.status(403).json({ message: 'You are not a member of this board' });
        }

        const cards = await Card.findAllByBoard(boardId);
        res.status(200).json(cards);
    } catch (error) {
        console.error('Error fetching cards:', error);
        res.status(500).json({ message: 'Server error fetching cards' });
    }
};

const getCardById = async (req, res) => {
    try {
        const { boardId, id } = req.params;
        const userId = req.user.uid;

        // Check if board exists and user is a member
        const board = await Board.findById(boardId);
        if (!board) {
            return res.status(404).json({ message: 'Board not found' });
        }

        const members = board.members || [board.userId];
        if (!members.includes(userId)) {
            return res.status(403).json({ message: 'You are not a member of this board' });
        }

        const card = await Card.findById(id);
        if (!card) {
            return res.status(404).json({ message: 'Card not found' });
        }

        if (card.boardId !== boardId) {
            return res.status(404).json({ message: 'Card not found in this board' });
        }

        res.status(200).json(card);
    } catch (error) {
        console.error('Error fetching card:', error);
        res.status(500).json({ message: 'Server error fetching card' });
    }
};

const getCardsByUser = async (req, res) => {
    try {
        const { boardId, userId: targetUserId } = req.params;
        const userId = req.user.uid;

        // Check if board exists and user is a member
        const board = await Board.findById(boardId);
        if (!board) {
            return res.status(404).json({ message: 'Board not found' });
        }

        const members = board.members || [board.userId];
        if (!members.includes(userId)) {
            return res.status(403).json({ message: 'You are not a member of this board' });
        }

        const cards = await Card.findByUser(boardId, targetUserId);
        res.status(200).json(cards);
    } catch (error) {
        console.error('Error fetching user cards:', error);
        res.status(500).json({ message: 'Server error fetching user cards' });
    }
};

const updateCard = async (req, res) => {
    try {
        const { boardId, id } = req.params;
        const { name, description } = req.body;
        const userId = req.user.uid;

        // Check if board exists and user is a member
        const board = await Board.findById(boardId);
        if (!board) {
            return res.status(404).json({ message: 'Board not found' });
        }

        const members = board.members || [board.userId];
        if (!members.includes(userId)) {
            return res.status(403).json({ message: 'You are not a member of this board' });
        }

        const card = await Card.findById(id);
        if (!card) {
            return res.status(404).json({ message: 'Card not found' });
        }

        if (card.boardId !== boardId) {
            return res.status(404).json({ message: 'Card not found in this board' });
        }

        // Only card creator can update
        if (card.userId !== userId) {
            return res.status(403).json({ message: 'Only card creator can update the card' });
        }

        const updatedCard = await Card.update(id, { name, description });
        res.status(200).json(updatedCard);
    } catch (error) {
        console.error('Error updating card:', error);
        res.status(500).json({ message: 'Server error updating card' });
    }
};

const deleteCard = async (req, res) => {
    try {
        const { boardId, id } = req.params;
        const userId = req.user.uid;

        // Check if board exists and user is a member
        const board = await Board.findById(boardId);
        if (!board) {
            return res.status(404).json({ message: 'Board not found' });
        }

        const members = board.members || [board.userId];
        if (!members.includes(userId)) {
            return res.status(403).json({ message: 'You are not a member of this board' });
        }

        const card = await Card.findById(id);
        if (!card) {
            return res.status(404).json({ message: 'Card not found' });
        }

        if (card.boardId !== boardId) {
            return res.status(404).json({ message: 'Card not found in this board' });
        }

        // Only card creator can delete
        if (card.userId !== userId) {
            return res.status(403).json({ message: 'Only card creator can delete the card' });
        }

        await Card.delete(id);
        res.status(204).send();
    } catch (error) {
        console.error('Error deleting card:', error);
        res.status(500).json({ message: 'Server error deleting card' });
    }
};

module.exports = {
    createCard,
    getCards,
    getCardById,
    getCardsByUser,
    updateCard,
    deleteCard
};
