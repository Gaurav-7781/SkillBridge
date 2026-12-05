const mongoose = require('mongoose');
const Assessment = require('../models/Assessment');
const Question = require('../models/Question');
const AssessmentResult = require('../models/AssessmentResult');

/**
 * @desc    List active assessments with skill metadata
 * @route   GET /api/assessments
 * @access  Private
 */
const getAssessments = async (req, res, next) => {
  try {
    const assessments = await Assessment.find({ isActive: true })
      .populate('skill', 'name category description')
      .sort({ createdAt: 1 })
      .select('-__v');

    res.status(200).json({ assessments });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single assessment and its questions (without correctAnswer or explanation)
 * @route   GET /api/assessments/:id
 * @access  Private
 */
const getAssessmentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid assessment ID.' });
    }

    const assessment = await Assessment.findOne({ _id: id, isActive: true })
      .populate('skill', 'name category')
      .select('-__v');

    if (!assessment) {
      return res.status(404).json({ message: 'Assessment not found.' });
    }

    // Explicitly exclude correctAnswer and explanation before submission
    const questions = await Question.find({ assessmentId: assessment._id })
      .select('_id assessmentId skillId topic questionText options difficulty')
      .lean();

    res.status(200).json({ assessment, questions });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit assessment answers, compute scores on backend, and save AssessmentResult
 * @route   POST /api/assessments/:id/submit
 * @access  Private
 */
const submitAssessment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { answers, submissionKey } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid assessment ID.' });
    }

    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ message: 'Submitted answers must be a non-empty array.' });
    }

    const assessment = await Assessment.findOne({ _id: id, isActive: true });
    if (!assessment) {
      return res.status(404).json({ message: 'Assessment not found or inactive.' });
    }

    // Prevent accidental duplicate submissions for the same client attempt
    if (submissionKey && typeof submissionKey === 'string') {
      const existingSubmission = await AssessmentResult.findOne({
        userId: req.user._id,
        submissionKey: submissionKey.trim(),
      });
      if (existingSubmission) {
        return res.status(409).json({
          message: 'This assessment attempt has already been submitted.',
          resultId: existingSubmission._id,
        });
      }
    }

    // Fetch questions with answer keys on the backend only
    const questions = await Question.find({ assessmentId: assessment._id }).select(
      '+correctAnswer +explanation'
    );

    if (questions.length === 0) {
      return res.status(400).json({ message: 'Assessment has no questions configured.' });
    }

    const questionMap = new Map(questions.map((q) => [q._id.toString(), q]));
    const submittedMap = new Map();

    for (const item of answers) {
      if (!item || typeof item.questionId !== 'string') {
        return res.status(400).json({ message: 'Each answer entry must include a valid questionId.' });
      }

      if (!questionMap.has(item.questionId)) {
        return res.status(400).json({
          message: `Question ${item.questionId} does not belong to this assessment.`,
        });
      }

      if (submittedMap.has(item.questionId)) {
        return res.status(400).json({
          message: `Duplicate answer submitted for question ${item.questionId}.`,
        });
      }

      const selected = typeof item.selectedAnswer === 'string' ? item.selectedAnswer : '';
      const question = questionMap.get(item.questionId);

      if (selected !== '' && !question.options.includes(selected)) {
        return res.status(400).json({
          message: `Invalid answer option selected for question ${item.questionId}.`,
        });
      }

      submittedMap.set(item.questionId, selected);
    }

    // Score calculation and topic-wise aggregation on the backend
    let correctAnswers = 0;
    const topicBuckets = new Map();
    const answerReview = [];

    for (const question of questions) {
      const qId = question._id.toString();
      const selectedAnswer = submittedMap.get(qId) || '';
      const isCorrect = selectedAnswer === question.correctAnswer;

      if (isCorrect) {
        correctAnswers += 1;
      }

      const bucket = topicBuckets.get(question.topic) || {
        topic: question.topic,
        total: 0,
        correct: 0,
      };
      bucket.total += 1;
      if (isCorrect) bucket.correct += 1;
      topicBuckets.set(question.topic, bucket);

      answerReview.push({
        questionId: question._id,
        topic: question.topic,
        questionText: question.questionText,
        selectedAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        explanation: question.explanation,
      });
    }

    const totalQuestions = questions.length;
    const incorrectAnswers = totalQuestions - correctAnswers;
    const score = Math.round((correctAnswers / totalQuestions) * 100);

    const topicScores = Array.from(topicBuckets.values()).map((bucket) => ({
      topic: bucket.topic,
      total: bucket.total,
      correct: bucket.correct,
      percentage: Math.round((bucket.correct / bucket.total) * 100),
    }));

    const resultPayload = {
      userId: req.user._id,
      assessmentId: assessment._id,
      totalQuestions,
      correctAnswers,
      incorrectAnswers,
      score,
      topicScores,
      answerReview,
      completedAt: new Date(),
    };

    if (submissionKey && typeof submissionKey === 'string' && submissionKey.trim()) {
      resultPayload.submissionKey = submissionKey.trim();
    }

    const result = await AssessmentResult.create(resultPayload);

    res.status(201).json({ result });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAssessments, getAssessmentById, submitAssessment };
