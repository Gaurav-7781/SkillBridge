const { ALLOWED_ROLES, User } = require('../models/User');

/**
 * @desc    Get authenticated student profile
 * @route   GET /api/profile
 * @access  Private
 */
const getProfile = async (req, res) => {
  res.status(200).json({
    user: req.user.toJSON(),
  });
};

/**
 * @desc    Update authenticated student profile (name & targetRole)
 * @route   PUT /api/profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, targetRole } = req.body;
    const updates = {};

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
        return res.status(400).json({
          message: 'Name must be between 2 and 80 characters.',
        });
      }
      updates.name = name.trim();
    }

    if (targetRole !== undefined) {
      if (typeof targetRole !== 'string' || !ALLOWED_ROLES.includes(targetRole)) {
        return res.status(400).json({
          message: 'Target role must be Frontend Developer, Backend Developer, or Full Stack Developer.',
        });
      }
      updates.targetRole = targetRole;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No valid profile fields provided to update.' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { returnDocument: 'after', runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.status(200).json({
      user: updatedUser.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile };
