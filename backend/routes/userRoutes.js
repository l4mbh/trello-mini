const express = require('express');
const { protect } = require('../middlewares/authMiddleware');
const {
    updateUser,
    getUserById
} = require('../controllers/userController');

const router = express.Router();

router.use(protect);


router.route('/:id')
    .put(updateUser)
    .get(getUserById);

module.exports = router;
