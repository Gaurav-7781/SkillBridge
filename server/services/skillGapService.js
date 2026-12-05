const Assessment = require('../models/Assessment');
const AssessmentResult = require('../models/AssessmentResult');
const { RoleSkill } = require('../models/RoleSkill');

const STATUS_PRIORITY = {
  'Not Assessed': 0,
  Weak: 1,
  'Needs Improvement': 2,
  Strong: 3,
};

const IMPORTANCE_PRIORITY = {
  high: 0,
  medium: 1,
  low: 2,
};

/**
 * Determines status label from currentScore and targetScore.
 * Missing scores are never treated as zero.
 */
function classifySkillStatus(currentScore, targetScore) {
  if (currentScore === null || currentScore === undefined) {
    return { status: 'Not Assessed', gap: null };
  }

  const gap = Math.max(0, targetScore - currentScore);

  if (currentScore >= targetScore) {
    return { status: 'Strong', gap: 0 };
  }
  if (gap <= 20) {
    return { status: 'Needs Improvement', gap };
  }
  return { status: 'Weak', gap };
}

/**
 * Generates a transparent, rule-based plain-language explanation for a skill.
 */
function buildExplanation({ skillName, currentScore, targetScore, gap, status }) {
  if (status === 'Not Assessed') {
    return `For ${skillName}, no assessment has been completed yet. Take the ${skillName} assessment to evaluate your proficiency.`;
  }
  if (status === 'Strong') {
    return `Your ${skillName} proficiency (${currentScore}%) meets the ${targetScore}% target benchmark. Continue practicing to maintain it.`;
  }
  if (status === 'Needs Improvement') {
    return `Your ${skillName} proficiency is ${currentScore}%, while the selected role targets ${targetScore}%. You have a ${gap}-point skill gap to close with focused practice.`;
  }
  return `Your ${skillName} proficiency is ${currentScore}%, while the selected role requires ${targetScore}%. You have a ${gap}-point skill gap. Prioritize improving ${skillName}.`;
}

/**
 * Computes current skill proficiency (from latest completed attempt per skill),
 * role-based skill gaps, status classifications, explanations, and prioritized order.
 */
async function computeSkillGapAnalysis(user) {
  const targetRole = user.targetRole || '';

  if (!targetRole) {
    return {
      targetRole: '',
      hasTargetRole: false,
      summary: {
        totalSkills: 0,
        assessedCount: 0,
        notAssessedCount: 0,
        weakCount: 0,
        needsImprovementCount: 0,
        strongCount: 0,
        overallReadiness: null,
        averageGap: null,
      },
      skills: [],
    };
  }

  const [roleBenchmarks, results, activeAssessments] = await Promise.all([
    RoleSkill.find({ role: targetRole }).populate('skill', 'name category description').lean(),
    AssessmentResult.find({ userId: user._id })
      .populate('assessmentId', 'skill title')
      .sort({ completedAt: -1 })
      .lean(),
    Assessment.find({ isActive: true }).select('_id skill title').lean(),
  ]);

  // Map each skillId to its latest completed assessment score (historical results remain untouched)
  const latestScoreBySkill = new Map();
  for (const res of results) {
    const skillId = res.assessmentId?.skill?.toString();
    if (!skillId || latestScoreBySkill.has(skillId)) continue;

    latestScoreBySkill.set(skillId, {
      score: res.score,
      completedAt: res.completedAt,
      assessmentTitle: res.assessmentId?.title || '',
    });
  }

  // Map skillId to an active assessmentId for direct "Take assessment" links
  const assessmentBySkill = new Map();
  for (const assess of activeAssessments) {
    const skillId = assess.skill?.toString();
    if (skillId && !assessmentBySkill.has(skillId)) {
      assessmentBySkill.set(skillId, assess._id.toString());
    }
  }

  const analyzedSkills = roleBenchmarks.map((benchmark) => {
    const skillDoc = benchmark.skill;
    const skillId = skillDoc._id.toString();
    const latest = latestScoreBySkill.get(skillId);
    const currentScore = latest ? latest.score : null;

    const { status, gap } = classifySkillStatus(currentScore, benchmark.targetScore);
    const explanation = buildExplanation({
      skillName: skillDoc.name,
      currentScore,
      targetScore: benchmark.targetScore,
      gap,
      status,
    });

    return {
      skillId,
      skillName: skillDoc.name,
      category: skillDoc.category,
      assessmentId: assessmentBySkill.get(skillId) || null,
      currentScore,
      targetScore: benchmark.targetScore,
      gap,
      importance: benchmark.importance,
      status,
      explanation,
      lastAssessedAt: latest ? latest.completedAt : null,
    };
  });

  // Prioritize: 1. Not Assessed, 2. Weak, 3. Needs Improvement, 4. Strong
  // Within the same status, sort by importance (high -> low), then gap descending
  analyzedSkills.sort((a, b) => {
    const statusDiff = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
    if (statusDiff !== 0) return statusDiff;

    const impDiff = IMPORTANCE_PRIORITY[a.importance] - IMPORTANCE_PRIORITY[b.importance];
    if (impDiff !== 0) return impDiff;

    const gapA = a.gap ?? a.targetScore;
    const gapB = b.gap ?? b.targetScore;
    if (gapB !== gapA) return gapB - gapA;

    return a.skillName.localeCompare(b.skillName);
  });

  // Compute summary metrics without fabricating 0s for unassessed skills
  const assessed = analyzedSkills.filter((s) => s.currentScore !== null);
  const notAssessedCount = analyzedSkills.filter((s) => s.status === 'Not Assessed').length;
  const weakCount = analyzedSkills.filter((s) => s.status === 'Weak').length;
  const needsImprovementCount = analyzedSkills.filter((s) => s.status === 'Needs Improvement').length;
  const strongCount = analyzedSkills.filter((s) => s.status === 'Strong').length;

  const overallReadiness =
    assessed.length > 0
      ? Math.round(
          assessed.reduce((sum, s) => sum + s.currentScore, 0) / assessed.length
        )
      : null;

  const averageGap =
    assessed.length > 0
      ? Math.round(assessed.reduce((sum, s) => sum + s.gap, 0) / assessed.length)
      : null;

  return {
    targetRole,
    hasTargetRole: true,
    summary: {
      totalSkills: analyzedSkills.length,
      assessedCount: assessed.length,
      notAssessedCount,
      weakCount,
      needsImprovementCount,
      strongCount,
      overallReadiness,
      averageGap,
    },
    skills: analyzedSkills,
  };
}

module.exports = {
  computeSkillGapAnalysis,
  classifySkillStatus,
  buildExplanation,
};
