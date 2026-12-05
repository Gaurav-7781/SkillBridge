const AssessmentResult = require('../models/AssessmentResult');

/**
 * Computes chronological progress analytics from official AssessmentResult records only.
 * AI Practice quizzes are never stored in AssessmentResult and do not affect these metrics.
 */
async function computeProgressAnalytics(userId) {
  const results = await AssessmentResult.find({ userId })
    .select('-answerReview -__v')
    .populate({
      path: 'assessmentId',
      select: 'title skill',
      populate: {
        path: 'skill',
        select: 'name category',
      },
    })
    .sort({ completedAt: 1 }) // Chronological order for trend calculations
    .lean();

  const totalAttempts = results.length;

  if (totalAttempts === 0) {
    return {
      summary: {
        totalAttempts: 0,
        averageScore: null,
        latestScore: null,
        previousScore: null,
        overallDelta: null,
        latestAssessmentTitle: null,
        latestSkillName: null,
        latestCompletedAt: null,
      },
      timeline: [],
      skillTrends: [],
      recentActivity: [],
    };
  }

  const totalScoreSum = results.reduce((sum, r) => sum + r.score, 0);
  const averageScore = Math.round(totalScoreSum / totalAttempts);

  const latest = results[totalAttempts - 1];
  const previous = totalAttempts >= 2 ? results[totalAttempts - 2] : null;
  const overallDelta = previous !== null ? latest.score - previous.score : null;

  const timeline = results.map((r, idx) => ({
    resultId: r._id.toString(),
    attemptNumber: idx + 1,
    assessmentTitle: r.assessmentId?.title || 'Assessment',
    skillName: r.assessmentId?.skill?.name || 'Skill',
    score: r.score,
    completedAt: r.completedAt,
    dateLabel: new Date(r.completedAt).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    }),
  }));

  // Group attempts chronologically by skill
  const skillBuckets = new Map();

  for (const r of results) {
    const skillObj = r.assessmentId?.skill;
    if (!skillObj?._id) continue;

    const skillId = skillObj._id.toString();
    if (!skillBuckets.has(skillId)) {
      skillBuckets.set(skillId, {
        skillId,
        skillName: skillObj.name,
        category: skillObj.category,
        attempts: [],
      });
    }

    skillBuckets.get(skillId).attempts.push({
      resultId: r._id.toString(),
      score: r.score,
      completedAt: r.completedAt,
      dateLabel: new Date(r.completedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
    });
  }

  const skillTrends = Array.from(skillBuckets.values())
    .map((bucket) => {
      const count = bucket.attempts.length;
      const latestAttempt = bucket.attempts[count - 1];
      const previousAttempt = count >= 2 ? bucket.attempts[count - 2] : null;
      const delta = previousAttempt !== null ? latestAttempt.score - previousAttempt.score : null;

      let trendStatus = 'insufficient_history';
      if (delta !== null) {
        if (delta > 0) trendStatus = 'improved';
        else if (delta < 0) trendStatus = 'declined';
        else trendStatus = 'unchanged';
      }

      return {
        skillId: bucket.skillId,
        skillName: bucket.skillName,
        category: bucket.category,
        attemptCount: count,
        latestScore: latestAttempt.score,
        previousScore: previousAttempt ? previousAttempt.score : null,
        delta,
        trendStatus,
        history: bucket.attempts.map((a, i) => ({
          attemptNumber: i + 1,
          ...a,
        })),
      };
    })
    .sort((a, b) => a.skillName.localeCompare(b.skillName));

  const recentActivity = [...results]
    .reverse()
    .slice(0, 5)
    .map((r) => ({
      resultId: r._id.toString(),
      assessmentTitle: r.assessmentId?.title || 'Assessment',
      skillName: r.assessmentId?.skill?.name || 'Skill',
      score: r.score,
      correctAnswers: r.correctAnswers,
      totalQuestions: r.totalQuestions,
      completedAt: r.completedAt,
    }));

  return {
    summary: {
      totalAttempts,
      averageScore,
      latestScore: latest.score,
      previousScore: previous ? previous.score : null,
      overallDelta,
      latestAssessmentTitle: latest.assessmentId?.title || null,
      latestSkillName: latest.assessmentId?.skill?.name || null,
      latestCompletedAt: latest.completedAt,
    },
    timeline,
    skillTrends,
    recentActivity,
  };
}

module.exports = { computeProgressAnalytics };
