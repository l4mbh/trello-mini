const express = require('express');
const { protect } = require('../middlewares/authMiddleware');
const {
    createBoard,
    getBoards,
    getBoardById,
    updateBoard,
    deleteBoard,
    inviteMember
} = require('../controllers/boardController');

const router = express.Router();

router.use(protect); //authentication middleware to all routes


// Board Routes
router.route('/')
    .post(createBoard)
    .get(getBoards);

// Member management
router.route('/:id/invite')
    .post(inviteMember);

router.route('/:id')
    .get(getBoardById)
    .put(updateBoard)
    .delete(deleteBoard);

module.exports = router;
