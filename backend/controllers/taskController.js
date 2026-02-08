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

const createTask = (io) => async (req, res) => {
    try {
        const { boardId, id: cardId } = req.params;
        const { title, description, status, dueDate, githubAttachments } = req.body;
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

        console.log('Creating task in DB...', { cardId, title });
        const newTask = await Task.create({
            cardId,
            ownerId: userId,
            title,
            description: description || '',
            status: status || 'new',
            dueDate: dueDate || null,
            githubAttachments: githubAttachments || []
        });
        console.log('Task created in DB:', newTask?.id);

        // Emit Socket.IO event for real-time update
        try {
            if (members && Array.isArray(members)) {
                members.forEach(member => {
                    console.log('Emitting to member:', member);
                    io.to(`user_${member}`).emit('task_created', {
                        boardId,
                        cardId,
                        task: newTask
                    });
                });
            } else {
                console.warn('Members list is invalid:', members);
            }
        } catch (socketError) {
            console.error('Socket emission failed:', socketError);
            // Don't fail the request if socket fails
        }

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

        // Fetch owner info to get email
        const User = require('../models/userModel');
        const owner = await User.findById(task.ownerId);
        const taskWithOwnerInfo = {
            ...task,
            ownerEmail: owner?.email || 'Unknown'
        };

        res.status(200).json(taskWithOwnerInfo);
    } catch (error) {
        console.error('Error fetching task:', error);
        res.status(500).json({ message: 'Server error fetching task' });
    }
};

const updateTask = (io) => async (req, res) => {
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

        // Emit Socket.IO event for real-time update
        members.forEach(member => {
            io.to(`user_${member}`).emit('task_updated', {
                boardId,
                cardId,
                task: updatedTask
            });
        });

        res.status(200).json(updatedTask);
    } catch (error) {
        console.error('Error updating task:', error);
        res.status(500).json({ message: 'Server error updating task' });
    }
};

const deleteTask = (io) => async (req, res) => {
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

        // Emit Socket.IO event for real-time update
        members.forEach(member => {
            io.to(`user_${member}`).emit('task_deleted', {
                boardId,
                cardId,
                taskId
            });
        });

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

        // VALIDATION: Member to assign MUST be a board member (Pure Trello Model)
        if (!members.includes(memberId)) {
            return res.status(400).json({ message: 'Can only assign board members to tasks' });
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

        await Task.assignMember(taskId, memberId);

        // Auto-change status from 'new' to 'todo' when first member is assigned
        if (task.status === 'new') {
            await Task.update(taskId, { status: 'todo' });
        }

        // Get updated task
        const updatedTask = await Task.findById(taskId);

        // Emit Socket.IO event for real-time update
        io.to(`user_${userId}`).emit('task_updated', {
            boardId,
            cardId,
            task: updatedTask
        });

        // Broadcast to all board members
        members.forEach(member => {
            if (member !== userId) {
                io.to(`user_${member}`).emit('task_updated', {
                    boardId,
                    cardId,
                    task: updatedTask
                });
            }
        });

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

        res.status(201).json({ taskId, memberId, task: updatedTask });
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

        const assignedMemberIds = await Task.getAssignedMembers(taskId);

        // Fetch full user info for each assigned member
        const User = require('../models/userModel');
        const assignedMembersWithInfo = await Promise.all(
            assignedMemberIds.map(async (memberId) => {
                const user = await User.findById(memberId);
                return {
                    id: memberId,
                    name: user?.name || user?.email || 'Unknown User',
                    email: user?.email || '',
                    avatar: user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${memberId}`
                };
            })
        );

        res.status(200).json(assignedMembersWithInfo);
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

const reorderTasks = (io) => async (req, res) => {
    try {
        const { boardId } = req.params;
        const { items } = req.body; // Array of { id, position, cardId, status }
        const userId = req.user.uid;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ message: 'Items array is required' });
        }

        // Check board access
        const board = await Board.findById(boardId);
        if (!board) {
            return res.status(404).json({ message: 'Board not found' });
        }

        const members = board.members || [board.userId];
        if (!members.includes(userId)) {
            return res.status(403).json({ message: 'You are not a member of this board' });
        }

        await Task.updatePositions(items);

        members.forEach(member => {
            io.to(`user_${member}`).emit('tasks_reordered', {
                boardId,
                items
            });
        });

        res.status(200).json({ message: 'Tasks reordered successfully' });
    } catch (error) {
        console.error('Error reordering tasks:', error);
        res.status(500).json({ message: 'Server error reordering tasks' });
    }
};

const addGithubAttachment = (io) => async (req, res) => {
    try {
        const { boardId, id: cardId, taskId } = req.params;
        const { attachment } = req.body;
        const userId = req.user.uid;

        if (!attachment) {
            return res.status(400).json({ message: 'Attachment data is required' });
        }

        // Check board access
        const board = await Board.findById(boardId);
        if (!board) {
            return res.status(404).json({ message: 'Board not found' });
        }

        const members = board.members || [board.userId];
        if (!members.includes(userId)) {
            return res.status(403).json({ message: 'You are not a member of this board' });
        }

        const updatedTask = await Task.addGithubAttachment(taskId, attachment);

        // Emit Socket.IO event
        members.forEach(member => {
            io.to(`user_${member}`).emit('task_updated', {
                boardId,
                cardId,
                task: updatedTask
            });
        });

        res.status(200).json(updatedTask);
    } catch (error) {
        console.error('Error adding GitHub attachment:', error);
        res.status(500).json({ message: 'Server error adding GitHub attachment' });
    }
};

const removeGithubAttachment = (io) => async (req, res) => {
    try {
        const { boardId, id: cardId, taskId } = req.params;
        const { attachment } = req.body;
        const userId = req.user.uid;

        if (!attachment) {
            return res.status(400).json({ message: 'Attachment data is required' });
        }

        // Check board access
        const board = await Board.findById(boardId);
        if (!board) {
            return res.status(404).json({ message: 'Board not found' });
        }

        const members = board.members || [board.userId];
        if (!members.includes(userId)) {
            return res.status(403).json({ message: 'You are not a member of this board' });
        }

        const updatedTask = await Task.removeGithubAttachment(taskId, attachment);

        // Emit Socket.IO event
        members.forEach(member => {
            io.to(`user_${member}`).emit('task_updated', {
                boardId,
                cardId,
                task: updatedTask
            });
        });

        res.status(200).json(updatedTask);
    } catch (error) {
        console.error('Error removing GitHub attachment:', error);
        res.status(500).json({ message: 'Server error removing GitHub attachment' });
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
    getComments,
    reorderTasks,
    addGithubAttachment,
    removeGithubAttachment
};
