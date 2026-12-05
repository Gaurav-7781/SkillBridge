const mongoose = require('mongoose');
const { Roadmap } = require('../models/Roadmap');
const { RoadmapTask, TASK_STATUSES } = require('../models/RoadmapTask');
const {
  buildRoadmapSummary,
  generateRoadmapForUser,
  getActiveRoadmapForUser,
} = require('../services/roadmapService');

const ALLOWED_TRANSITIONS = {
  pending: ['pending', 'in_progress', 'completed'],
  in_progress: ['pending', 'in_progress', 'completed'],
  completed: ['pending', 'in_progress', 'completed'],
};

/**
 * @desc    Get authenticated student's active roadmap and tasks
 * @route   GET /api/roadmaps/me
 * @access  Private
 */
const getMyRoadmap = async (req, res, next) => {
  try {
    const data = await getActiveRoadmapForUser(req.user._id);
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate or regenerate personalized learning roadmap from skill gaps
 * @route   POST /api/roadmaps/generate
 * @access  Private
 */
const generateRoadmap = async (req, res, next) => {
  try {
    const data = await generateRoadmapForUser(req.user);
    res.status(201).json(data);
  } catch (error) {
    if (error.statusCode) {
      res.status(error.statusCode);
    }
    next(error);
  }
};

/**
 * @desc    Update status of a roadmap task owned by the authenticated student
 * @route   PATCH /api/roadmaps/tasks/:id/status
 * @access  Private
 */
const updateTaskStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid task ID.' });
    }

    if (!status || !TASK_STATUSES.includes(status)) {
      return res.status(400).json({
        message: 'Task status must be pending, in_progress, or completed.',
      });
    }

    const task = await RoadmapTask.findById(id);
    if (!task) {
      return res.status(404).json({ message: 'Roadmap task not found.' });
    }

    const roadmap = await Roadmap.findById(task.roadmapId);
    if (!roadmap || !roadmap.userId.equals(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to modify this roadmap task.' });
    }

    const validNextStatuses = ALLOWED_TRANSITIONS[task.status] || [];
    if (!validNextStatuses.includes(status)) {
      return res.status(400).json({
        message: `Cannot transition task from ${task.status} to ${status}.`,
      });
    }

    task.status = status;
    await task.save();

    const populatedTask = await RoadmapTask.findById(task._id).populate(
      'skillId',
      'name category'
    );

    const allTasks = await RoadmapTask.find({ roadmapId: roadmap._id }).sort({ order: 1 });
    const summary = buildRoadmapSummary(allTasks);

    res.status(200).json({
      task: populatedTask,
      summary,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMyRoadmap, generateRoadmap, updateTaskStatus };
