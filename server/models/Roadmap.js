const mongoose = require('mongoose');
const { TARGET_ROLES } = require('./RoleSkill');

const ROADMAP_STATUSES = ['active', 'archived'];

const roadmapSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    targetRole: {
      type: String,
      required: [true, 'Target role is required'],
      enum: {
        values: TARGET_ROLES,
        message: 'Target role must be Frontend Developer, Backend Developer, or Full Stack Developer',
      },
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: {
        values: ROADMAP_STATUSES,
        message: 'Roadmap status must be active or archived',
      },
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

// Guarantee at most one active roadmap per student
roadmapSchema.index(
  { userId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'active' },
  }
);

const Roadmap = mongoose.model('Roadmap', roadmapSchema);

module.exports = { Roadmap, ROADMAP_STATUSES };
