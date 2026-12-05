const Skill = require('../models/Skill');
const Question = require('../models/Question');
const { computeSkillGapAnalysis } = require('../services/skillGapService');
const {
  explainPracticeAnswer,
  generatePracticeQuiz,
} = require('../services/aiService');

const ALLOWED_DIFFICULTIES = ['easy', 'medium', 'hard'];

/**
 * @desc    Suggest weak skills and topics for AI practice based on skill gap analysis
 * @route   GET /api/ai/suggestions
 * @access  Private
 */
const getPracticeSuggestions = async (req, res, next) => {
  try {
    const [skills, analysis] = await Promise.all([
      Skill.find().sort({ name: 1 }).lean(),
      computeSkillGapAnalysis(req.user),
    ]);

    const topicsBySkill = {};
    for (const s of skills) {
      const topics = await Question.distinct('topic', { skillId: s._id });
      topicsBySkill[s.name] = topics.sort();
    }

    const prioritySkills = (analysis.skills || [])
      .filter((s) => s.status === 'Weak' || s.status === 'Needs Improvement')
      .map((s) => ({
        skillName: s.skillName,
        status: s.status,
        gap: s.gap,
        topics: topicsBySkill[s.skillName] || [],
      }));

    res.status(200).json({
      skills: skills.map((s) => ({
        _id: s._id,
        name: s.name,
        category: s.category,
        topics: topicsBySkill[s.name] || [],
      })),
      prioritySkills,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate an AI-assisted practice quiz (does not affect official scores)
 * @route   POST /api/ai/generate-quiz
 * @access  Private
 */
const generateQuiz = async (req, res, next) => {
  try {
    const { skill, topic, difficulty, numberOfQuestions } = req.body;

    if (!skill || typeof skill !== 'string' || !skill.trim()) {
      return res.status(400).json({ message: 'Skill is required.' });
    }

    const skillDoc = await Skill.findOne({
      name: { $regex: new RegExp(`^${skill.trim()}$`, 'i') },
    });
    if (!skillDoc) {
      return res.status(400).json({ message: 'Selected skill is invalid.' });
    }

    if (!topic || typeof topic !== 'string' || topic.trim().length < 2 || topic.trim().length > 100) {
      return res.status(400).json({ message: 'Topic must be between 2 and 100 characters.' });
    }

    if (!difficulty || !ALLOWED_DIFFICULTIES.includes(difficulty)) {
      return res.status(400).json({
        message: 'Difficulty must be easy, medium, or hard.',
      });
    }

    const count = Number(numberOfQuestions);
    if (!Number.isInteger(count) || count < 1 || count > 5) {
      return res.status(400).json({
        message: 'numberOfQuestions must be an integer between 1 and 5.',
      });
    }

    const fetcher = req.app.locals.aiFetcher;
    const questions = await generatePracticeQuiz(
      {
        skill: skillDoc.name,
        topic: topic.trim(),
        difficulty,
        numberOfQuestions: count,
      },
      fetcher
    );

    res.status(200).json({
      practiceMode: true,
      skill: skillDoc.name,
      topic: topic.trim(),
      difficulty,
      questions,
    });
  } catch (error) {
    if (error.statusCode) {
      res.status(error.statusCode);
    }
    next(error);
  }
};

/**
 * @desc    Generate a concise AI explanation for a practice question
 * @route   POST /api/ai/explain-answer
 * @access  Private
 */
const explainAnswer = async (req, res, next) => {
  try {
    const { question, options, selectedAnswer = '', correctAnswer, topic } = req.body;

    if (!question || typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({ message: 'Question text is required.' });
    }

    if (!Array.isArray(options) || options.length < 2 || options.length > 4) {
      return res.status(400).json({ message: 'Options must be an array of 2 to 4 strings.' });
    }

    if (!correctAnswer || typeof correctAnswer !== 'string' || !correctAnswer.trim()) {
      return res.status(400).json({ message: 'Correct answer is required.' });
    }

    if (!topic || typeof topic !== 'string' || !topic.trim()) {
      return res.status(400).json({ message: 'Topic is required.' });
    }

    const fetcher = req.app.locals.aiFetcher;
    const result = await explainPracticeAnswer(
      {
        question: question.trim(),
        options: options.map((o) => String(o).trim()),
        selectedAnswer: typeof selectedAnswer === 'string' ? selectedAnswer.trim() : '',
        correctAnswer: correctAnswer.trim(),
        topic: topic.trim(),
      },
      fetcher
    );

    res.status(200).json(result);
  } catch (error) {
    if (error.statusCode) {
      res.status(error.statusCode);
    }
    next(error);
  }
};

module.exports = { getPracticeSuggestions, generateQuiz, explainAnswer };
