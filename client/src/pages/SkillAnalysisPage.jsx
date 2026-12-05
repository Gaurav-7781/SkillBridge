import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Info,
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
import { analysisApi } from '../services/api';

const STATUS_BADGE_STYLES = {
  Strong: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'Needs Improvement': 'border-amber-200 bg-amber-50 text-amber-700',
  Weak: 'border-rose-200 bg-rose-50 text-rose-700',
  'Not Assessed': 'border-[#E7E5E0] bg-[#FAF9F6] text-[#6B7280]',
};

const IMPORTANCE_STYLES = {
  high: 'text-[#111827] font-semibold',
  medium: 'text-[#4B5563] font-medium',
  low: 'text-[#9CA3AF] font-normal',
};

export default function SkillAnalysisPage() {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const loadAnalysis = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await analysisApi.getSkillGaps();
        if (mounted) setAnalysis(data);
      } catch (err) {
        if (mounted) {
          setError(err.response?.data?.message || 'Unable to load skill gap analysis.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadAnalysis();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="py-16 text-center text-xs text-[#6B7280]">
        Computing role-based skill gap analysis...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
        {error}
      </div>
    );
  }

  if (!analysis?.hasTargetRole) {
    return (
      <div className="space-y-6">
        <div className="border-b border-[#E7E5E0] pb-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#2563EB]">
            Gap Intelligence
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#111827]">
            Skill Gap &amp; Role Benchmark Analysis
          </h2>
        </div>

        <div className="rounded-lg border border-[#E7E5E0] bg-white p-10 text-center">
          <Briefcase className="mx-auto h-6 w-6 text-[#9CA3AF]" strokeWidth={1.6} />
          <h3 className="mt-3 text-sm font-semibold text-[#111827]">
            No target placement role selected
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#6B7280]">
            Select your target job role in your student profile to compare your assessment scores against role-specific benchmarks.
          </p>
          <Link
            to="/profile"
            className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8]"
          >
            Select target role
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  const { targetRole, summary, skills } = analysis;
  const chartData = skills.map((s) => ({
    skill: s.skillName,
    Current: s.currentScore ?? 0,
    Target: s.targetScore,
    isAssessed: s.currentScore !== null,
  }));
  const prioritySkills = skills.filter((s) => s.status !== 'Strong');

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#E7E5E0] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#2563EB]">
            Gap Intelligence
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#111827]">
            Skill Gap Analysis
          </h2>
          <p className="mt-1 text-sm text-[#6B7280]">
            Comparing your latest assessment performance against{' '}
            <strong className="font-medium text-[#111827]">{targetRole}</strong> benchmarks.
          </p>
        </div>

        <Link
          to="/profile"
          className="inline-flex shrink-0 items-center gap-2 rounded-md border border-[#E7E5E0] bg-white px-3 py-1.5 text-xs font-medium text-[#374151] hover:bg-[#FAF9F6]"
        >
          <Briefcase className="h-3.5 w-3.5 text-[#6B7280]" />
          <span>Role:</span>
          <span className="text-[#111827]">{targetRole}</span>
        </Link>
      </div>

      {/* Overall Summary Strip */}
      <section className="grid grid-cols-1 divide-y divide-[#E7E5E0] rounded-lg border border-[#E7E5E0] bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        <div className="p-5">
          <p className="text-xs font-medium text-[#6B7280]">Assessed Readiness</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#111827]">
            {summary.overallReadiness !== null ? `${summary.overallReadiness}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            {summary.assessedCount === 0
              ? 'No assessments completed'
              : `Average across ${summary.assessedCount} assessed skill(s)`}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-[#6B7280]">Skills Assessed</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#111827]">
            {summary.assessedCount} / {summary.totalSkills}
          </p>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            {summary.notAssessedCount} pending assessment
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-[#6B7280]">Average Skill Gap</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#111827]">
            {summary.averageGap !== null ? `${summary.averageGap} pts` : '—'}
          </p>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            {summary.averageGap === null
              ? 'Complete an assessment to calculate'
              : 'Points below target benchmark'}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-[#6B7280]">Priority Skills</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#111827]">
            {prioritySkills.length}
          </p>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            {summary.weakCount} weak · {summary.needsImprovementCount} needs work
          </p>
        </div>
      </section>

      {/* Gap Visualization + Empty State Notice */}
      <section className="rounded-lg border border-[#E7E5E0] bg-white p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#111827]">
              Current Proficiency vs. Target Benchmark
            </h3>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              Visual comparison for {targetRole} required skills.
            </p>
          </div>
          {summary.assessedCount === 0 && (
            <span className="inline-flex items-center gap-1.5 self-start rounded border border-[#E7E5E0] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#6B7280]">
              <BarChart3 className="h-3.5 w-3.5" />
              Awaiting first assessment
            </span>
          )}
        </div>

        <div className="relative mt-6 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFECE6" />
              <XAxis
                dataKey="skill"
                axisLine={{ stroke: '#E7E5E0' }}
                tickLine={false}
                tick={{ fill: '#4B5563', fontSize: 12 }}
              />
              <YAxis
                domain={[0, 100]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#9CA3AF', fontSize: 11 }}
                tickFormatter={(v) => `${v}%`}
              />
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
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              {summary.assessedCount > 0 && (
                <Bar dataKey="Current" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={36} />
              )}
              <Bar dataKey="Target" fill="#CBD5E1" radius={[4, 4, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>

          {summary.assessedCount === 0 && (
            <div className="mt-4 flex items-center justify-between gap-4 rounded-md border border-dashed border-[#E2DFD9] bg-[#FAF9F6] px-4 py-3 text-xs">
              <div className="flex items-center gap-2 text-[#4B5563]">
                <Info className="h-4 w-4 shrink-0 text-[#2563EB]" />
                <span>
                  Target benchmarks are shown above. Take an assessment to plot your current proficiency against these targets.
                </span>
              </div>
              <Link
                to="/assessments"
                className="shrink-0 font-medium text-[#2563EB] hover:text-[#1D4ED8]"
              >
                Go to assessments
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Prioritized Skill Gap Breakdown & Explanations */}
      <section className="overflow-hidden rounded-lg border border-[#E7E5E0] bg-white">
        <div className="border-b border-[#E7E5E0] px-6 py-4">
          <h3 className="text-sm font-semibold text-[#111827]">
            Prioritized Skill Breakdown &amp; Explanations
          </h3>
          <p className="mt-0.5 text-xs text-[#6B7280]">
            Ordered by priority: Not Assessed, Weak, Needs Improvement, then Strong (weighted by role importance and gap size).
          </p>
        </div>

        <div className="divide-y divide-[#F1EFEA]">
          {skills.map((item, idx) => (
            <div
              key={item.skillId}
              className="flex flex-col gap-4 px-6 py-5 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="space-y-2 lg:max-w-2xl">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs text-[#9CA3AF]">
                    #{String(idx + 1).padStart(2, '0')}
                  </span>
                  <h4 className="text-sm font-semibold text-[#111827]">{item.skillName}</h4>
                  <span
                    className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium ${
                      STATUS_BADGE_STYLES[item.status]
                    }`}
                  >
                    {item.status === 'Weak' && <AlertTriangle className="mr-1 h-3 w-3" />}
                    {item.status === 'Strong' && <CheckCircle2 className="mr-1 h-3 w-3" />}
                    {item.status}
                  </span>
                  <span className={`text-[11px] capitalize ${IMPORTANCE_STYLES[item.importance]}`}>
                    {item.importance} importance
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-[#4B5563]">{item.explanation}</p>
              </div>

              <div className="flex flex-wrap items-center gap-6 lg:shrink-0">
                <div className="flex items-center gap-5 text-xs tabular-nums">
                  <div>
                    <span className="block text-[11px] text-[#9CA3AF]">Current</span>
                    <span className="font-semibold text-[#111827]">
                      {item.currentScore !== null ? `${item.currentScore}%` : 'Not Assessed'}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#9CA3AF]">Target</span>
                    <span className="font-semibold text-[#111827]">{item.targetScore}%</span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#9CA3AF]">Gap</span>
                    <span className="font-semibold text-[#111827]">
                      {item.gap !== null ? `${item.gap} pts` : '—'}
                    </span>
                  </div>
                </div>

                {item.assessmentId && (
                  <Link
                    to={`/assessments/${item.assessmentId}`}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#111827] transition-colors hover:border-[#D1D5DB] hover:bg-[#EFECE6]"
                  >
                    <ClipboardCheck className="h-3.5 w-3.5 text-[#2563EB]" />
                    <span>{item.currentScore === null ? 'Assess' : 'Retake'}</span>
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
