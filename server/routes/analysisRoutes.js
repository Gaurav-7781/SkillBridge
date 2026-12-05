const express = require('express');
const {
  getAnalysisSummary,
  getProgressAnalytics,
  getSkillGaps,
} = require('../controllers/analysisController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/skill-gaps', getSkillGaps);
router.get('/summary', getAnalysisSummary);
router.get('/progress', getProgressAnalytics);

module.exports = router;
