const mongoose = require('mongoose');

const TASK_STATUSES = ['pending', 'in_progress', 'completed'];

const roadmapTaskSchema = new mongoose.Schema(
  {
    roadmapId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Roadmap',
      required: [true, 'Roadmap reference is required'],
      index: true,
    },
    skillId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: [true, 'Skill reference is required'],
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Task description is required'],
      trim: true,
    },
    topic: {
      type: String,
      required: [true, 'Topic is required'],
      trim: true,
    },
    priority: {
      type: Number,
      required: [true, 'Priority is required'],
      min: 1,
    },
    estimatedHours: {
      type: Number,
      required: [true, 'Estimated hours is required'],
      min: 0.5,
    },
    status: {
      type: String,
      enum: {
        values: TASK_STATUSES,
        message: 'Task status must be pending, in_progress, or completed',
      },
      default: 'pending',
    },
    order: {
      type: Number,
      required: [true, 'Task order is required'],
      min: 1,
    },
  },
  {
    timestamps: true,
  }
);

const RoadmapTask = mongoose.model('RoadmapTask', roadmapTaskSchema);

module.exports = { RoadmapTask, TASK_STATUSES };
