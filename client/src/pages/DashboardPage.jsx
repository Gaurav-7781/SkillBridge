import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart3,
  Briefcase,
  ClipboardCheck,
  RefreshCw,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useApiHealth } from '../hooks/useApiHealth';
import { analysisApi, resultApi, roadmapApi } from '../services/api';

const EMPTY_CHART_AXES = [
  { topic: 'Core CS' },
  { topic: 'DSA' },
  { topic: 'Backend' },
  { topic: 'Frontend' },
  { topic: 'Databases' },
];

const NEXT_ACTIONS = [
  {
    step: '01',
    title: 'Set up student profile',
    detail: 'Account registration & academic details',
    to: '/profile',
    phase: 'Phase 2',
  },
  {
    step: '02',
    title: 'Select target job role',
    detail: 'Defines role-based skill benchmarks',
    to: '/profile',
    phase: 'Phase 3',
  },
  {
    step: '03',
    title: 'Complete baseline assessment',
    detail: 'Measures initial topic proficiency',
    to: '/assessments',
    phase: 'Phase 4',
  },
  {
    step: '04',
    title: 'Review skill gaps & roadmap',
    detail: 'Generates prioritized study tasks',
    to: '/roadmap',
    phase: 'Phase 5+',
  },
];

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { health, loading, error, refresh } = useApiHealth();
  const [recentResults, setRecentResults] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [roadmapSummary, setRoadmapSummary] = useState(null);
  const [progressSummary, setProgressSummary] = useState(null);
  const firstName = user?.name ? user.name.trim().split(/\s+/)[0] : 'Student';

  useEffect(() => {
    let mounted = true;
    Promise.all([
      resultApi.getMyResults(),
      analysisApi.getSkillGaps(),
      roadmapApi.getMyRoadmap(),
      analysisApi.getProgress(),
    ])
      .then(([resultsData, analysisData, roadmapData, progressData]) => {
        if (mounted) {
          setRecentResults(resultsData.results || []);
          setAnalysis(analysisData);
          setRoadmapSummary(roadmapData.summary);
          setProgressSummary(progressData.summary);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const attentionSkills = (analysis?.skills || [])
    .filter((s) => s.status !== 'Strong')
    .slice(0, 4);

  const hasAssessedSkills = (analysis?.summary?.assessedCount || 0) > 0;
  const chartData = hasAssessedSkills
    ? (analysis?.skills || []).map((s) => ({
        topic: s.skillName,
        Current: s.currentScore ?? 0,
        Target: s.targetScore,
        isAssessed: s.currentScore !== null,
      }))
    : EMPTY_CHART_AXES;

  return (
    <div className="space-y-8">
      {/* Editorial Greeting & Target Role Header */}
      <section className="flex flex-col gap-4 border-b border-[#E7E5E0] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#2563EB]">
            Placement Readiness Workspace
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#111827]">
            {getTimeGreeting()}, {firstName}
          </h2>
          <p className="mt-1 text-sm text-[#6B7280]">
            Evaluate your readiness against role benchmarks and track skill gap closure over time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 rounded-md border border-[#E7E5E0] bg-white px-3 py-1.5 text-xs font-medium text-[#374151] transition-colors hover:border-[#D1D5DB] hover:bg-[#F9FAFB]"
          >
            <Briefcase className="h-3.5 w-3.5 text-[#6B7280]" strokeWidth={1.75} />
            <span>Target Role:</span>
            <span className="text-[#111827]">{user?.targetRole || 'Not selected'}</span>
          </Link>

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E7E5E0] bg-white px-3 py-1.5 text-xs font-medium text-[#374151] transition-all hover:border-[#D1D5DB] hover:bg-[#F9FAFB] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-[#6B7280] ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Checking' : 'Check API'}</span>
          </button>
        </div>
      </section>

      {/* Hairline-divided KPI Strip (Linear / Stripe style) */}
      <section className="grid grid-cols-1 divide-y divide-[#E7E5E0] rounded-lg border border-[#E7E5E0] bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        <div className="p-5">
          <p className="text-xs font-medium text-[#6B7280]">Overall Skill Readiness</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#111827]">
            {analysis?.summary?.overallReadiness !== null &&
            analysis?.summary?.overallReadiness !== undefined
              ? `${analysis.summary.overallReadiness}%`
              : '—'}
          </p>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            {!analysis?.hasTargetRole
              ? 'Select target role first'
              : hasAssessedSkills
                ? `Across ${analysis.summary.assessedCount} assessed skill(s)`
                : 'Awaiting baseline assessment'}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-[#6B7280]">Skill Gap Summary</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#111827]">
            {analysis?.summary?.averageGap !== null && analysis?.summary?.averageGap !== undefined
              ? `${analysis.summary.averageGap} pts`
              : '—'}
          </p>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            {!analysis?.hasTargetRole
              ? 'Select target role to compare'
              : hasAssessedSkills
                ? `${analysis.summary.weakCount} weak · ${analysis.summary.needsImprovementCount} needs work`
                : 'No assessment scores yet'}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-[#6B7280]">Latest Assessment</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#111827]">
            {progressSummary?.latestScore !== null && progressSummary?.latestScore !== undefined
              ? `${progressSummary.latestScore}%`
              : '—'}
          </p>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            {!progressSummary || progressSummary.totalAttempts === 0
              ? 'No official attempts yet'
              : progressSummary.overallDelta !== null
                ? `${progressSummary.overallDelta > 0 ? `+${progressSummary.overallDelta}` : progressSummary.overallDelta} pts vs previous (${progressSummary.totalAttempts} total)`
                : `${progressSummary.latestSkillName} · 1 attempt`}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-[#6B7280]">Roadmap Progress</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#111827]">
            {roadmapSummary ? `${roadmapSummary.completionPercentage}%` : '0%'}
          </p>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            {roadmapSummary
              ? `${roadmapSummary.completedTasks} of ${roadmapSummary.totalTasks} tasks done`
              : 'Generate roadmap from gaps'}
          </p>
        </div>
      </section>

      {/* Asymmetric Analytical Split: Visualization (8 cols) + Next Actions (4 cols) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Skill Proficiency Visualization */}
        <div className="rounded-lg border border-[#E7E5E0] bg-white p-6 lg:col-span-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[#111827]">
                Skill Proficiency Overview
              </h3>
              <p className="mt-0.5 text-xs text-[#6B7280]">
                Topic-level readiness compared against target placement role requirements.
              </p>
            </div>
            <Link
              to="/skill-analysis"
              className="inline-flex items-center gap-1.5 rounded border border-[#E7E5E0] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#6B7280] hover:text-[#111827]"
            >
              <BarChart3 className="h-3 w-3" />
              {hasAssessedSkills ? 'View full analysis' : 'Awaiting data'}
            </Link>
          </div>

          <div className="relative mt-6 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFECE6" />
                <XAxis
                  dataKey="topic"
                  axisLine={{ stroke: '#E7E5E0' }}
                  tickLine={false}
                  tick={{ fill: '#9CA3AF', fontSize: 11 }}
                />
                <YAxis
                  domain={[0, 100]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#9CA3AF', fontSize: 11 }}
                  tickFormatter={(v) => `${v}%`}
                />
                {hasAssessedSkills && (
                  <>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E7E5E0',
                        borderRadius: '6px',
                        fontSize: '12px',
                      }}
                      formatter={(value, name, props) => {
                        if (name === 'Current' && !props.payload.isAssessed) {
                          return ['Not Assessed', name];
                        }
                        return [`${value}%`, name];
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="Current" fill="#2563EB" radius={[3, 3, 0, 0]} maxBarSize={32} />
                    <Bar dataKey="Target" fill="#CBD5E1" radius={[3, 3, 0, 0]} maxBarSize={32} />
                  </>
                )}
              </BarChart>
            </ResponsiveContainer>

            {/* Clean empty-state overlay — no fabricated bars */}
            {!hasAssessedSkills && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="rounded-md border border-[#E7E5E0] bg-[#FAF9F6]/95 px-4 py-3 text-center shadow-2xs">
                  <p className="text-xs font-medium text-[#374151]">
                    No assessment data available yet
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6B7280]">
                    Skill proficiency bars will appear after your first completed assessment.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Skills Needing Attention / Recommended Next Actions */}
        <div className="rounded-lg border border-[#E7E5E0] bg-white lg:col-span-4">
          <div className="flex items-center justify-between border-b border-[#E7E5E0] px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-[#111827]">
                {analysis?.hasTargetRole ? 'Skills Needing Attention' : 'Recommended Next Actions'}
              </h3>
              <p className="mt-0.5 text-xs text-[#6B7280]">
                {analysis?.hasTargetRole
                  ? 'Top priorities from your role gap analysis.'
                  : 'Complete setup to unlock personalized insights.'}
              </p>
            </div>
            {analysis?.hasTargetRole && (
              <Link
                to="/skill-analysis"
                className="text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8]"
              >
                All
              </Link>
            )}
          </div>
          <div className="divide-y divide-[#F1EFEA]">
            {analysis?.hasTargetRole ? (
              attentionSkills.length === 0 ? (
                <div className="px-5 py-8 text-center text-xs text-[#6B7280]">
                  All benchmark skills for {analysis.targetRole} are currently Strong.
                </div>
              ) : (
                attentionSkills.map((skill, idx) => (
                  <Link
                    key={skill.skillId}
                    to={skill.assessmentId ? `/assessments/${skill.assessmentId}` : '/skill-analysis'}
                    className="group flex items-start justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[#FAF9F6]"
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 font-mono text-[11px] font-medium text-[#9CA3AF]">
                        0{idx + 1}
                      </span>
                      <div>
                        <p className="text-[13px] font-medium text-[#111827] group-hover:text-[#2563EB]">
                          {skill.skillName}
                        </p>
                        <p className="mt-0.5 text-xs text-[#6B7280]">
                          {skill.currentScore !== null
                            ? `${skill.currentScore}% vs ${skill.targetScore}% target`
                            : `Target: ${skill.targetScore}% · Not assessed`}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="rounded border border-[#E7E5E0] bg-[#FAF9F6] px-1.5 py-0.5 text-[10px] font-medium text-[#4B5563]">
                        {skill.status}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#9CA3AF] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2563EB]" />
                    </div>
                  </Link>
                ))
              )
            ) : (
              NEXT_ACTIONS.map((item) => (
                <Link
                  key={item.step}
                  to={item.to}
                  className="group flex items-start justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[#FAF9F6]"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 font-mono text-[11px] font-medium text-[#9CA3AF]">
                      {item.step}
                    </span>
                    <div>
                      <p className="text-[13px] font-medium text-[#111827] group-hover:text-[#2563EB]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6B7280]">{item.detail}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="rounded border border-[#E7E5E0] bg-[#FAF9F6] px-1.5 py-0.5 text-[10px] font-medium text-[#6B7280]">
                      {item.phase}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#9CA3AF] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2563EB]" />
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Recent Assessment Activity Table */}
      <section className="overflow-hidden rounded-lg border border-[#E7E5E0] bg-white">
        <div className="flex items-center justify-between border-b border-[#E7E5E0] px-6 py-4">
          <div>
            <h3 className="text-sm font-semibold text-[#111827]">Recent Assessment Activity</h3>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              History of completed diagnostics and AI-generated practice quizzes.
            </p>
          </div>
          <Link
            to="/assessments"
            className="text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8]"
          >
            View assessments
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E7E5E0] bg-[#FAF9F6] text-[11px] font-medium uppercase tracking-wider text-[#6B7280]">
              <tr>
                <th className="px-6 py-3">Assessment</th>
                <th className="px-6 py-3">Topic</th>
                <th className="px-6 py-3">Score</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EFEA]">
              {recentResults.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <ClipboardCheck className="h-5 w-5 text-[#9CA3AF]" strokeWidth={1.6} />
                      <p className="mt-2 text-xs font-medium text-[#374151]">
                        No assessments taken yet
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#6B7280]">
                        Start an assessment to see your scores and topic breakdown here.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                recentResults.slice(0, 5).map((res) => (
                  <tr key={res._id} className="transition-colors hover:bg-[#FAF9F6]">
                    <td className="px-6 py-3.5 font-medium text-[#111827]">
                      <Link to={`/results/${res._id}`} className="hover:text-[#2563EB]">
                        {res.assessmentId?.title || 'Assessment'}
                      </Link>
                    </td>
                    <td className="px-6 py-3.5 text-[#6B7280]">
                      {res.assessmentId?.skill?.name || '—'}
                    </td>
                    <td className="px-6 py-3.5 font-semibold tabular-nums text-[#111827]">
                      {res.score}%
                    </td>
                    <td className="px-6 py-3.5 text-[#6B7280]">
                      {new Date(res.completedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="inline-flex items-center rounded border border-[#E7E5E0] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#374151]">
                        Completed
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Understated System Diagnostics Footer (Live /api/health data) */}
      <section className="flex flex-col gap-3 rounded-lg border border-[#E7E5E0] bg-white px-5 py-3.5 text-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-[#4B5563]">
          <span className="font-mono text-[11px] font-medium text-[#111827]">GET /api/health</span>
          <span className="text-[#D1D5DB]">•</span>
          {loading ? (
            <span>Connecting to backend service...</span>
          ) : error ? (
            <span className="text-rose-600">Connection error: {error}</span>
          ) : (
            <span>
              Status: <strong className="font-medium text-emerald-700">{health?.status}</strong>
              {' · '}Database: <strong className="font-medium text-[#111827]">{health?.database}</strong>
              {' · '}Env: <strong className="font-medium text-[#111827]">{health?.environment}</strong>
            </span>
          )}
        </div>
        {health?.timestamp && (
          <span className="font-mono text-[11px] text-[#9CA3AF]">
            Checked {new Date(health.timestamp).toLocaleTimeString()}
          </span>
        )}
      </section>
    </div>
  );
}
