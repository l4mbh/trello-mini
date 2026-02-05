const express = require('express');
const { protect } = require('../middlewares/authMiddleware');
const {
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
} = require('../controllers/taskController');

const createTaskRoutes = (io) => {
    const router = express.Router();

    // All routes require authentication
    router.use(protect);

    // Task CRUD routes
    router.get('/boards/:boardId/cards/:id/tasks', getTasks);
    router.post('/boards/:boardId/cards/:id/tasks', createTask);
    router.get('/boards/:boardId/cards/:id/tasks/:taskId', getTaskById);
    router.put('/boards/:boardId/cards/:id/tasks/:taskId', updateTask);
    router.delete('/boards/:boardId/cards/:id/tasks/:taskId', deleteTask);

    // Task assignment routes (with Socket.IO)
    router.post('/boards/:boardId/cards/:id/tasks/:taskId/assign', assignMember(io));
    router.get('/boards/:boardId/cards/:id/tasks/:taskId/assign', getAssignedMembers);
    router.delete('/boards/:boardId/cards/:id/tasks/:taskId/assign/:memberId', unassignMember);

    // Task comments routes (with Socket.IO)
    router.post('/boards/:boardId/cards/:id/tasks/:taskId/comments', addComment(io));
    router.get('/boards/:boardId/cards/:id/tasks/:taskId/comments', getComments);

    return router;
};

module.exports = createTaskRoutes;
