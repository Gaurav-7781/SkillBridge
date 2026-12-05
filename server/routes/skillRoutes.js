const express = require('express');
const { getSkills } = require('../controllers/skillController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/', getSkills);

module.exports = router;
