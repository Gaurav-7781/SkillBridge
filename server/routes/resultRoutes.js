const express = require('express');
const { getMyResults, getResultById } = require('../controllers/resultController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/me', getMyResults);
router.get('/:id', getResultById);

module.exports = router;
