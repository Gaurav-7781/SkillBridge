const Skill = require('../models/Skill');

/**
 * @desc    List all available skills
 * @route   GET /api/skills
 * @access  Private
 */
const getSkills = async (req, res, next) => {
  try {
    const skills = await Skill.find().sort({ name: 1 }).select('-__v');
    res.status(200).json({ skills });
  } catch (error) {
    next(error);
  }
};

module.exports = { getSkills };
