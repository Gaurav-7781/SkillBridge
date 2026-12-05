const express = require('express');
const {
  explainAnswer,
  generateQuiz,
  getPracticeSuggestions,
} = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/suggestions', getPracticeSuggestions);
router.post('/generate-quiz', generateQuiz);
router.post('/explain-answer', explainAnswer);

module.exports = router;
