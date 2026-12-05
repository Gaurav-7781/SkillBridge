const express = require('express');
const {
  generateRoadmap,
  getMyRoadmap,
  updateTaskStatus,
} = require('../controllers/roadmapController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/me', getMyRoadmap);
router.post('/generate', generateRoadmap);
router.patch('/tasks/:id/status', updateTaskStatus);

module.exports = router;
