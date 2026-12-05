const mongoose = require('mongoose');
const AssessmentResult = require('../models/AssessmentResult');

/**
 * @desc    Get authenticated student's assessment history
 * @route   GET /api/results/me
 * @access  Private
 */
const getMyResults = async (req, res, next) => {
  try {
    const results = await AssessmentResult.find({ userId: req.user._id })
      .select('-answerReview -__v')
      .populate({
        path: 'assessmentId',
        select: 'title duration skill',
        populate: {
          path: 'skill',
          select: 'name category',
        },
      })
      .sort({ completedAt: -1 });

    res.status(200).json({ results });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get detailed assessment result by ID (owned by authenticated student)
 * @route   GET /api/results/:id
 * @access  Private
 */
const getResultById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid result ID.' });
    }

    const result = await AssessmentResult.findById(id)
      .select('-__v')
      .populate({
        path: 'assessmentId',
        select: 'title description duration skill',
        populate: {
          path: 'skill',
          select: 'name category',
        },
      });

    if (!result) {
      return res.status(404).json({ message: 'Assessment result not found.' });
    }

    if (!result.userId.equals(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to view this assessment result.' });
    }

    res.status(200).json({ result });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMyResults, getResultById };
