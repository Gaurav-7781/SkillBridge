const express = require('express');
const {
  getAssessmentById,
  getAssessments,
  submitAssessment,
} = require('../controllers/assessmentController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getAssessments);
router.get('/:id', getAssessmentById);
router.post('/:id/submit', submitAssessment);

module.exports = router;
