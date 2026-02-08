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
    getComments,
    reorderTasks,
    addGithubAttachment,
    removeGithubAttachment
} = require('../controllers/taskController');

const createTaskRoutes = (io) => {
    const router = express.Router();

    // All routes require authentication
    router.use(protect);

    // Task CRUD routes
    router.get('/boards/:boardId/cards/:id/tasks', getTasks);
    router.post('/boards/:boardId/cards/:id/tasks', createTask(io));
    router.get('/boards/:boardId/cards/:id/tasks/:taskId', getTaskById);
    router.put('/boards/:boardId/cards/:id/tasks/:taskId', updateTask(io));
    router.delete('/boards/:boardId/cards/:id/tasks/:taskId', deleteTask(io));

    // Reorder tasks
    router.put('/boards/:boardId/tasks/reorder', reorderTasks(io));

    // Task assignment routes (with Socket.IO)
    router.post('/boards/:boardId/cards/:id/tasks/:taskId/assign', assignMember(io));
    router.get('/boards/:boardId/cards/:id/tasks/:taskId/assign', getAssignedMembers);
    router.delete('/boards/:boardId/cards/:id/tasks/:taskId/assign/:memberId', unassignMember);

    // Task comments routes (with Socket.IO)
    router.post('/boards/:boardId/cards/:id/tasks/:taskId/comments', addComment(io));
    router.get('/boards/:boardId/cards/:id/tasks/:taskId/comments', getComments);

    // GitHub Attachment routes
    router.post('/boards/:boardId/cards/:id/tasks/:taskId/github-attachments', addGithubAttachment(io));
    router.delete('/boards/:boardId/cards/:id/tasks/:taskId/github-attachments', removeGithubAttachment(io));

    return router;
};

module.exports = createTaskRoutes;
