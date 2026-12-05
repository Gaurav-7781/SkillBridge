const express = require('express');
const { getRoles, getRoleSkills } = require('../controllers/roleController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getRoles);
router.get('/:id/skills', getRoleSkills);

module.exports = router;
