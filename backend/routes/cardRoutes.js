const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const {
    createCard,
    getCards,
    getCardById,
    getCardsByUser,
    updateCard,
    deleteCard
} = require('../controllers/cardController');

// All routes require authentication
router.use(protect);

// Card routes
router.post('/boards/:boardId/cards', createCard);
router.get('/boards/:boardId/cards', getCards);
router.get('/boards/:boardId/cards/user/:userId', getCardsByUser);
router.get('/boards/:boardId/cards/:id', getCardById);
router.put('/boards/:boardId/cards/:id', updateCard);
router.delete('/boards/:boardId/cards/:id', deleteCard);

module.exports = router;
