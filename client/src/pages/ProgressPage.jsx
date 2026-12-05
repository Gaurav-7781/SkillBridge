import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ClipboardCheck,
  Minus,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { analysisApi } from '../services/api';

function TrendBadge({ status, delta }) {
  if (status === 'insufficient_history' || delta === null) {
    return (
      <span className="inline-flex items-center rounded border border-[#E7E5E0] bg-[#FAF9F6] px-2 py-0.5 text-[11px] text-[#6B7280]">
        Insufficient history
      </span>
    );
  }
  if (status === 'improved') {
    return (
      <span className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 tabular-nums">
        <TrendingUp className="h-3 w-3" />+{delta} pts
      </span>
    );
  }
  if (status === 'declined') {
    return (
      <span className="inline-flex items-center gap-1 rounded border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700 tabular-nums">
        <TrendingDown className="h-3 w-3" />
        {delta} pts
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded border border-[#E7E5E0] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#4B5563] tabular-nums">
      <Minus className="h-3 w-3" />0 pts
    </span>
  );
}

export default function ProgressPage() {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    analysisApi
      .getProgress()
      .then((data) => {
        if (mounted) setProgress(data);
      })
      .catch((err) => {
        if (mounted) {
          setError(err.response?.data?.message || 'Unable to load progress analytics.');
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="py-16 text-center text-xs text-[#6B7280]">
        Loading progress analytics...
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

  const { summary, timeline, skillTrends, recentActivity } = progress || {};

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-[#E7E5E0] pb-5">
        <p className="text-xs font-medium uppercase tracking-wider text-[#2563EB]">
          Longitudinal Tracking
        </p>
        <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#111827]">
          Progress Analytics
        </h2>
        <p className="mt-1 text-sm text-[#6B7280]">
          Track official assessment performance over time and compare your latest scores against previous attempts.
        </p>
      </div>

      {/* Empty State for First-Time Users */}
      {!summary || summary.totalAttempts === 0 ? (
        <div className="rounded-lg border border-dashed border-[#E2DFD9] bg-white p-12 text-center">
          <ClipboardCheck className="mx-auto h-6 w-6 text-[#9CA3AF]" strokeWidth={1.6} />
          <h3 className="mt-3 text-sm font-semibold text-[#111827]">
            No official assessment history yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#6B7280]">
            Complete official skill assessments to record baseline scores and track your improvement over time. AI Practice quizzes are kept separate.
          </p>
          <Link
            to="/assessments"
            className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8]"
          >
            Take an assessment
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <>
          {/* Summary Strip */}
          <section className="grid grid-cols-1 divide-y divide-[#E7E5E0] rounded-lg border border-[#E7E5E0] bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            <div className="p-5">
              <p className="text-xs font-medium text-[#6B7280]">Official Assessments</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#111827]">
                {summary.totalAttempts}
              </p>
              <p className="mt-1 text-xs text-[#9CA3AF]">Completed official attempts</p>
            </div>

            <div className="p-5">
              <p className="text-xs font-medium text-[#6B7280]">Average Score</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#111827]">
                {summary.averageScore}%
              </p>
              <p className="mt-1 text-xs text-[#9CA3AF]">Across all official attempts</p>
            </div>

            <div className="p-5">
              <p className="text-xs font-medium text-[#6B7280]">Latest Score</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#111827]">
                {summary.latestScore}%
              </p>
              <p className="mt-1 truncate text-xs text-[#9CA3AF]">
                {summary.latestSkillName || summary.latestAssessmentTitle}
              </p>
            </div>

            <div className="p-5">
              <p className="text-xs font-medium text-[#6B7280]">Latest vs. Previous</p>
              <div className="mt-2">
                {summary.overallDelta === null ? (
                  <p className="text-sm font-medium text-[#6B7280]">Insufficient history</p>
                ) : (
                  <p
                    className={`text-2xl font-semibold tracking-tight tabular-nums ${
                      summary.overallDelta > 0
                        ? 'text-emerald-700'
                        : summary.overallDelta < 0
                          ? 'text-rose-600'
                          : 'text-[#111827]'
                    }`}
                  >
                    {summary.overallDelta > 0 ? `+${summary.overallDelta}` : summary.overallDelta} pts
                  </p>
                )}
              </div>
              <p className="mt-1 text-xs text-[#9CA3AF]">
                {summary.overallDelta === null
                  ? 'Need 2+ attempts for trend'
                  : `Previous attempt: ${summary.previousScore}%`}
              </p>
            </div>
          </section>

          {/* Assessment Attempts Over Time Chart */}
          <section className="rounded-lg border border-[#E7E5E0] bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-[#111827]">
                  Assessment Performance Over Time
                </h3>
                <p className="mt-0.5 text-xs text-[#6B7280]">
                  Chronological progression across official assessment attempts.
                </p>
              </div>
              <span className="rounded border border-[#E7E5E0] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#6B7280] tabular-nums">
                {timeline.length} {timeline.length === 1 ? 'attempt' : 'attempts'}
              </span>
            </div>

            {timeline.length < 2 ? (
              <div className="mt-6 flex min-h-48 items-center justify-center rounded-md border border-dashed border-[#E2DFD9] bg-[#FAF9F6] px-6 text-center">
                <div className="max-w-sm">
                  <p className="text-xs font-medium text-[#374151]">
                    Insufficient history to plot a trend
                  </p>
                  <p className="mt-1 text-[11px] text-[#6B7280]">
                    You have 1 completed assessment ({timeline[0].score}%). Complete at least one more official assessment to visualize progress over time.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-6 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={timeline} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFECE6" />
                    <XAxis
                      dataKey="dateLabel"
                      axisLine={{ stroke: '#E7E5E0' }}
                      tickLine={false}
                      tick={{ fill: '#6B7280', fontSize: 11 }}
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
                      formatter={(value, _name, props) => [
                        `${value}% (${props.payload.skillName})`,
                        `Attempt #${props.payload.attemptNumber}`,
                      ]}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#2563EB"
                      strokeWidth={2}
                      dot={{ r: 4, fill: '#2563EB', strokeWidth: 0 }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          {/* Skill-Wise Score Trends */}
          <section className="overflow-hidden rounded-lg border border-[#E7E5E0] bg-white">
            <div className="border-b border-[#E7E5E0] px-6 py-4">
              <h3 className="text-sm font-semibold text-[#111827]">
                Skill-Wise Score Comparison
              </h3>
              <p className="mt-0.5 text-xs text-[#6B7280]">
                Latest official score compared to the previous attempt for each assessed skill.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E7E5E0] bg-[#FAF9F6] text-[11px] font-medium uppercase tracking-wider text-[#6B7280]">
                  <tr>
                    <th className="px-6 py-3">Skill</th>
                    <th className="px-6 py-3">Attempts</th>
                    <th className="px-6 py-3">Previous</th>
                    <th className="px-6 py-3">Latest</th>
                    <th className="px-6 py-3">Trend</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1EFEA]">
                  {skillTrends.map((item) => (
                    <tr key={item.skillId} className="hover:bg-[#FAF9F6]">
                      <td className="px-6 py-3.5 font-medium text-[#111827]">
                        {item.skillName}
                      </td>
                      <td className="px-6 py-3.5 tabular-nums text-[#6B7280]">
                        {item.attemptCount}
                      </td>
                      <td className="px-6 py-3.5 tabular-nums text-[#6B7280]">
                        {item.previousScore !== null ? `${item.previousScore}%` : '—'}
                      </td>
                      <td className="px-6 py-3.5 font-semibold tabular-nums text-[#111827]">
                        {item.latestScore}%
                      </td>
                      <td className="px-6 py-3.5">
                        <TrendBadge status={item.trendStatus} delta={item.delta} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Recent Official Assessment Activity */}
          <section className="overflow-hidden rounded-lg border border-[#E7E5E0] bg-white">
            <div className="flex items-center justify-between border-b border-[#E7E5E0] px-6 py-4">
              <div>
                <h3 className="text-sm font-semibold text-[#111827]">
                  Recent Official Activity
                </h3>
                <p className="mt-0.5 text-xs text-[#6B7280]">
                  Your 5 most recent official assessment submissions.
                </p>
              </div>
              <Link
                to="/assessments"
                className="text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8]"
              >
                All assessments
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E7E5E0] bg-[#FAF9F6] text-[11px] font-medium uppercase tracking-wider text-[#6B7280]">
                  <tr>
                    <th className="px-6 py-3">Assessment</th>
                    <th className="px-6 py-3">Skill</th>
                    <th className="px-6 py-3">Score</th>
                    <th className="px-6 py-3">Completed</th>
                    <th className="px-6 py-3 text-right">Report</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1EFEA]">
                  {recentActivity.map((item) => (
                    <tr key={item.resultId} className="hover:bg-[#FAF9F6]">
                      <td className="px-6 py-3.5 font-medium text-[#111827]">
                        {item.assessmentTitle}
                      </td>
                      <td className="px-6 py-3.5 text-[#6B7280]">{item.skillName}</td>
                      <td className="px-6 py-3.5 font-semibold tabular-nums text-[#111827]">
                        {item.score}% ({item.correctAnswers}/{item.totalQuestions})
                      </td>
                      <td className="px-6 py-3.5 text-[#6B7280]">
                        {new Date(item.completedAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <Link
                          to={`/results/${item.resultId}`}
                          className="font-medium text-[#2563EB] hover:text-[#1D4ED8]"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
