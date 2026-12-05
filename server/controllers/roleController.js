const { RoleSkill, TARGET_ROLES } = require('../models/RoleSkill');

const ROLE_DESCRIPTIONS = {
  'Frontend Developer': 'UI engineering, React component architecture, and modern JavaScript.',
  'Backend Developer': 'Database systems, API design, authentication, and server-side logic.',
  'Full Stack Developer': 'End-to-end engineering across frontend, backend, databases, and DSA.',
};

function resolveRoleName(rawParam) {
  const decoded = decodeURIComponent(rawParam || '').trim();
  const normalized = decoded.toLowerCase().replace(/-/g, ' ');
  return TARGET_ROLES.find((role) => role.toLowerCase() === normalized) || null;
}

/**
 * @desc    List available target job roles with benchmark counts
 * @route   GET /api/roles
 * @access  Private
 */
const getRoles = async (req, res, next) => {
  try {
    const counts = await RoleSkill.aggregate([
      { $group: { _id: '$role', skillCount: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [c._id, c.skillCount]));

    const roles = TARGET_ROLES.map((role) => ({
      id: role.toLowerCase().replace(/\s+/g, '-'),
      name: role,
      description: ROLE_DESCRIPTIONS[role] || '',
      skillCount: countMap.get(role) || 0,
    }));

    res.status(200).json({ roles });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get skill benchmarks for a specific target role
 * @route   GET /api/roles/:id/skills
 * @access  Private
 */
const getRoleSkills = async (req, res, next) => {
  try {
    const roleName = resolveRoleName(req.params.id);

    if (!roleName) {
      return res.status(404).json({ message: 'Target role not found.' });
    }

    const benchmarks = await RoleSkill.find({ role: roleName })
      .populate('skill', 'name category description')
      .sort({ targetScore: -1 })
      .select('-__v');

    res.status(200).json({
      role: roleName,
      skills: benchmarks,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getRoles, getRoleSkills };
