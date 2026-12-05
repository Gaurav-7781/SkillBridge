const mongoose = require('mongoose');

const TARGET_ROLES = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
];

const IMPORTANCE_LEVELS = ['high', 'medium', 'low'];

const roleSkillSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      required: [true, 'Target role is required'],
      enum: {
        values: TARGET_ROLES,
        message: 'Role must be Frontend Developer, Backend Developer, or Full Stack Developer',
      },
      trim: true,
    },
    skill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: [true, 'Skill reference is required'],
    },
    targetScore: {
      type: Number,
      required: [true, 'Target score is required'],
      min: [0, 'Target score cannot be below 0'],
      max: [100, 'Target score cannot exceed 100'],
    },
    importance: {
      type: String,
      required: [true, 'Importance level is required'],
      enum: {
        values: IMPORTANCE_LEVELS,
        message: 'Importance must be high, medium, or low',
      },
      default: 'medium',
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate role-skill benchmark entries
roleSkillSchema.index({ role: 1, skill: 1 }, { unique: true });

const RoleSkill = mongoose.model('RoleSkill', roleSkillSchema);

module.exports = { RoleSkill, TARGET_ROLES, IMPORTANCE_LEVELS };
