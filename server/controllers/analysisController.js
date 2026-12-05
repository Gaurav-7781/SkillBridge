const { computeSkillGapAnalysis } = require('../services/skillGapService');
const { computeProgressAnalytics } = require('../services/progressService');

/**
 * @desc    Get full role-based skill gap analysis for authenticated student
 * @route   GET /api/analysis/skill-gaps
 * @access  Private
 */
const getSkillGaps = async (req, res, next) => {
  try {
    const analysis = await computeSkillGapAnalysis(req.user);
    res.status(200).json(analysis);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get concise analysis summary & top priority skills for Dashboard
 * @route   GET /api/analysis/summary
 * @access  Private
 */
const getAnalysisSummary = async (req, res, next) => {
  try {
    const analysis = await computeSkillGapAnalysis(req.user);
    const topPriorities = analysis.skills.filter((s) => s.status !== 'Strong').slice(0, 3);

    res.status(200).json({
      targetRole: analysis.targetRole,
      hasTargetRole: analysis.hasTargetRole,
      summary: analysis.summary,
      topPriorities,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get chronological progress analytics from official AssessmentResult records
 * @route   GET /api/analysis/progress
 * @access  Private
 */
const getProgressAnalytics = async (req, res, next) => {
  try {
    const progress = await computeProgressAnalytics(req.user._id);
    res.status(200).json(progress);
  } catch (error) {
    next(error);
  }
};

module.exports = { getSkillGaps, getAnalysisSummary, getProgressAnalytics };
