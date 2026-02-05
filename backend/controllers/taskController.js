const Task = require('../models/taskModel');
const Card = require('../models/cardModel');
const Board = require('../models/boardModel');

const getTasks = async (req, res) => {
    try {
        const { boardId, id: cardId } = req.params;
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

        // Check if card exists and belongs to board
        const card = await Card.findById(cardId);
        if (!card) {
            return res.status(404).json({ message: 'Card not found' });
        }

        if (card.boardId !== boardId) {
            return res.status(404).json({ message: 'Card not found in this board' });
        }

        const tasks = await Task.findAllByCard(cardId);
        res.status(200).json(tasks);
    } catch (error) {
        console.error('Error fetching tasks:', error);
        res.status(500).json({ message: 'Server error fetching tasks' });
    }
};

const createTask = async (req, res) => {
    try {
        const { boardId, id: cardId } = req.params;
        const { title, description, status } = req.body;
        const userId = req.user.uid;

        if (!title) {
            return res.status(400).json({ message: 'Title is required' });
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

        // Check if card exists and belongs to board
        const card = await Card.findById(cardId);
        if (!card) {
            return res.status(404).json({ message: 'Card not found' });
        }

        if (card.boardId !== boardId) {
            return res.status(404).json({ message: 'Card not found in this board' });
        }

        const newTask = await Task.create({
            cardId,
            ownerId: userId,
            title,
            description: description || '',
            status: status || 'todo'
        });

        res.status(201).json(newTask);
    } catch (error) {
        console.error('Error creating task:', error);
        res.status(500).json({ message: 'Server error creating task' });
    }
};

const getTaskById = async (req, res) => {
    try {
        const { boardId, id: cardId, taskId } = req.params;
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

        // Check if card exists and belongs to board
        const card = await Card.findById(cardId);
        if (!card) {
            return res.status(404).json({ message: 'Card not found' });
        }

        if (card.boardId !== boardId) {
            return res.status(404).json({ message: 'Card not found in this board' });
        }

        const task = await Task.findById(taskId);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.cardId !== cardId) {
            return res.status(404).json({ message: 'Task not found in this card' });
        }

        res.status(200).json(task);
    } catch (error) {
        console.error('Error fetching task:', error);
        res.status(500).json({ message: 'Server error fetching task' });
    }
};

const updateTask = async (req, res) => {
    try {
        const { boardId, id: cardId, taskId } = req.params;
        const { title, description, status } = req.body;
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

        // Check if card exists and belongs to board
        const card = await Card.findById(cardId);
        if (!card) {
            return res.status(404).json({ message: 'Card not found' });
        }

        if (card.boardId !== boardId) {
            return res.status(404).json({ message: 'Card not found in this board' });
        }

        const task = await Task.findById(taskId);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.cardId !== cardId) {
            return res.status(404).json({ message: 'Task not found in this card' });
        }

        const updateData = {};
        if (title !== undefined) updateData.title = title;
        if (description !== undefined) updateData.description = description;
        if (status !== undefined) updateData.status = status;

        const updatedTask = await Task.update(taskId, updateData);
        res.status(200).json(updatedTask);
    } catch (error) {
        console.error('Error updating task:', error);
        res.status(500).json({ message: 'Server error updating task' });
    }
};

const deleteTask = async (req, res) => {
    try {
        const { boardId, id: cardId, taskId } = req.params;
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

        // Check if card exists and belongs to board
        const card = await Card.findById(cardId);
        if (!card) {
            return res.status(404).json({ message: 'Card not found' });
        }

        if (card.boardId !== boardId) {
            return res.status(404).json({ message: 'Card not found in this board' });
        }

        const task = await Task.findById(taskId);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.cardId !== cardId) {
            return res.status(404).json({ message: 'Task not found in this card' });
        }

        // Only task owner can delete
        if (task.ownerId !== userId) {
            return res.status(403).json({ message: 'Only task owner can delete the task' });
        }

        await Task.delete(taskId);
        res.status(204).send();
    } catch (error) {
        console.error('Error deleting task:', error);
        res.status(500).json({ message: 'Server error deleting task' });
    }
};

const assignMember = (io) => async (req, res) => {
    try {
        const { boardId, id: cardId, taskId } = req.params;
        const { memberId } = req.body;
        const userId = req.user.uid;
        const userEmail = req.user.email;

        if (!memberId) {
            return res.status(400).json({ message: 'Member ID is required' });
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

        // Check if card exists and belongs to board
        const card = await Card.findById(cardId);
        if (!card) {
            return res.status(404).json({ message: 'Card not found' });
        }

        if (card.boardId !== boardId) {
            return res.status(404).json({ message: 'Card not found in this board' });
        }

        // Check if member to assign is a card member
        const cardMembers = card.members || [];
        if (!cardMembers.includes(memberId)) {
            return res.status(400).json({ message: 'Can only assign card members to tasks' });
        }

        const task = await Task.findById(taskId);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.cardId !== cardId) {
            return res.status(404).json({ message: 'Task not found in this card' });
        }

        await Task.assignMember(taskId, memberId);

        // Create and emit notification to assigned member
        const Notification = require('../models/notificationModel');
        const User = require('../models/userModel');

        const assigner = await User.findById(userId);
        const notification = await Notification.create({
            userId: memberId,
            type: 'task_assigned',
            title: 'Task Assignment',
            message: `${assigner?.email || userEmail} assigned you to task "${task.title}"`,
            data: {
                taskId,
                cardId,
                boardId,
                taskTitle: task.title,
                assignerId: userId,
                assignerEmail: assigner?.email || userEmail
            },
            requiresAction: false
        });

        io.to(`user_${memberId}`).emit('notification', notification);

        res.status(201).json({ taskId, memberId });
    } catch (error) {
        console.error('Error assigning member:', error);
        res.status(500).json({ message: 'Server error assigning member' });
    }
};

const getAssignedMembers = async (req, res) => {
    try {
        const { boardId, id: cardId, taskId } = req.params;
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

        // Check if card exists and belongs to board
        const card = await Card.findById(cardId);
        if (!card) {
            return res.status(404).json({ message: 'Card not found' });
        }

        if (card.boardId !== boardId) {
            return res.status(404).json({ message: 'Card not found in this board' });
        }

        const task = await Task.findById(taskId);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.cardId !== cardId) {
            return res.status(404).json({ message: 'Task not found in this card' });
        }

        const assignedMembers = await Task.getAssignedMembers(taskId);
        const result = assignedMembers.map(memberId => ({ taskId, memberId }));
        res.status(200).json(result);
    } catch (error) {
        console.error('Error fetching assigned members:', error);
        res.status(500).json({ message: 'Server error fetching assigned members' });
    }
};

const unassignMember = async (req, res) => {
    try {
        const { boardId, id: cardId, taskId, memberId } = req.params;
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

        // Check if card exists and belongs to board
        const card = await Card.findById(cardId);
        if (!card) {
            return res.status(404).json({ message: 'Card not found' });
        }

        if (card.boardId !== boardId) {
            return res.status(404).json({ message: 'Card not found in this board' });
        }

        const task = await Task.findById(taskId);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.cardId !== cardId) {
            return res.status(404).json({ message: 'Task not found in this card' });
        }

        await Task.unassignMember(taskId, memberId);
        res.status(204).send();
    } catch (error) {
        console.error('Error unassigning member:', error);
        res.status(500).json({ message: 'Server error unassigning member' });
    }
};

const addComment = (io) => async (req, res) => {
    try {
        const { boardId, id: cardId, taskId } = req.params;
        const { content } = req.body;
        const userId = req.user.uid;
        const userEmail = req.user.email;

        if (!content) {
            return res.status(400).json({ message: 'Content is required' });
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

        // Check if card exists and belongs to board
        const card = await Card.findById(cardId);
        if (!card) {
            return res.status(404).json({ message: 'Card not found' });
        }

        if (card.boardId !== boardId) {
            return res.status(404).json({ message: 'Card not found in this board' });
        }

        const task = await Task.findById(taskId);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.cardId !== cardId) {
            return res.status(404).json({ message: 'Task not found in this card' });
        }

        const newComment = await Task.addComment(taskId, {
            taskId,
            userId,
            userEmail,
            content
        });

        // Create and emit notification to task owner and assigned members
        const Notification = require('../models/notificationModel');
        const User = require('../models/userModel');

        const commenter = await User.findById(userId);
        const assignedMembers = task.assignedMembers || [];
        const notifyUserIds = [task.ownerId, ...assignedMembers].filter(
            id => id !== userId // Don't notify the commenter
        );

        // Remove duplicates
        const uniqueUserIds = [...new Set(notifyUserIds)];

        // Create and send notification to each user
        for (const targetUserId of uniqueUserIds) {
            const notification = await Notification.create({
                userId: targetUserId,
                type: 'task_comment',
                title: 'New Comment',
                message: `${commenter?.email || userEmail} commented on "${task.title}"`,
                data: {
                    taskId,
                    cardId,
                    boardId,
                    taskTitle: task.title,
                    commenterId: userId,
                    commenterEmail: commenter?.email || userEmail,
                    commentContent: content
                },
                requiresAction: false
            });

            io.to(`user_${targetUserId}`).emit('notification', notification);
        }

        res.status(201).json(newComment);
    } catch (error) {
        console.error('Error adding comment:', error);
        res.status(500).json({ message: 'Server error adding comment' });
    }
};

const getComments = async (req, res) => {
    try {
        const { boardId, id: cardId, taskId } = req.params;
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

        // Check if card exists and belongs to board
        const card = await Card.findById(cardId);
        if (!card) {
            return res.status(404).json({ message: 'Card not found' });
        }

        if (card.boardId !== boardId) {
            return res.status(404).json({ message: 'Card not found in this board' });
        }

        const task = await Task.findById(taskId);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        if (task.cardId !== cardId) {
            return res.status(404).json({ message: 'Task not found in this card' });
        }

        const comments = await Task.getComments(taskId);
        res.status(200).json(comments);
    } catch (error) {
        console.error('Error fetching comments:', error);
        res.status(500).json({ message: 'Server error fetching comments' });
    }
};

module.exports = {
    getTasks,
    createTask,
    getTaskById,
    updateTask,
    deleteTask,
    assignMember,
    getAssignedMembers,
    unassignMember,
    addComment,
    getComments
};
