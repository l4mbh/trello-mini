const express = require('express');
const { protect } = require('../middlewares/authMiddleware');
const {
    createCard,
    getCards,
    getCardById,
    updateCard,
    deleteCard
} = require('../controllers/cardController');

const createCardRoutes = (io) => {
    const router = express.Router();

    // All routes require authentication
    router.use(protect);

    // Card routes
    router.post('/boards/:boardId/cards', createCard(io));
    router.get('/boards/:boardId/cards', getCards);
    router.get('/boards/:boardId/cards/:id', getCardById);
    router.put('/boards/:boardId/cards/:id', updateCard(io));
    router.delete('/boards/:boardId/cards/:id', deleteCard(io));

    return router;
};

module.exports = createCardRoutes;
