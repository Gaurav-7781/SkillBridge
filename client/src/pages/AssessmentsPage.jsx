import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  ClipboardCheck,
  FileQuestion,
  History,
} from 'lucide-react';
import { assessmentApi, resultApi } from '../services/api';

export default function AssessmentsPage() {
  const [assessments, setAssessments] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      setLoading(true);
      setError('');
      try {
        const [assessData, resultsData] = await Promise.all([
          assessmentApi.getAssessments(),
          resultApi.getMyResults(),
        ]);
        if (mounted) {
          setAssessments(assessData.assessments || []);
          setResults(resultsData.results || []);
        }
      } catch (err) {
        if (mounted) {
          setError(err.response?.data?.message || 'Failed to load assessments.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadData();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E7E5E0] pb-5">
        <p className="text-xs font-medium uppercase tracking-wider text-[#2563EB]">
          Evaluation Engine
        </p>
        <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#111827]">
          Skill-Based Assessments
        </h2>
        <p className="mt-1 text-sm text-[#6B7280]">
          Complete topic-classified technical assessments to benchmark your proficiency and review detailed explanations.
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Available Assessments */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#111827]">Available Assessments</h3>
          {!loading && (
            <span className="text-xs text-[#6B7280] tabular-nums">
              {assessments.length} {assessments.length === 1 ? 'module' : 'modules'}
            </span>
          )}
        </div>

        {loading ? (
          <div className="rounded-lg border border-[#E7E5E0] bg-white px-6 py-10 text-center text-xs text-[#6B7280]">
            Loading assessments...
          </div>
        ) : assessments.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#E2DFD9] bg-white px-6 py-12 text-center">
            <ClipboardCheck className="mx-auto h-6 w-6 text-[#9CA3AF]" strokeWidth={1.6} />
            <p className="mt-2.5 text-sm font-medium text-[#111827]">
              No assessments available
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">
              Assessments will appear here once they are published to the question bank.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {assessments.map((item) => (
              <div
                key={item._id}
                className="flex flex-col justify-between rounded-lg border border-[#E7E5E0] bg-white p-6 transition-colors hover:border-[#D1D5DB]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded border border-[#E7E5E0] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#374151]">
                      {item.skill?.name || 'Skill'}
                    </span>
                    <span className="text-[11px] text-[#9CA3AF]">
                      {item.skill?.category || ''}
                    </span>
                  </div>

                  <h4 className="mt-3 text-base font-semibold tracking-tight text-[#111827]">
                    {item.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#6B7280]">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#F1EFEA] pt-4">
                  <div className="flex items-center gap-4 text-xs text-[#6B7280] tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#9CA3AF]" />
                      {item.duration} min
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <FileQuestion className="h-3.5 w-3.5 text-[#9CA3AF]" />
                      {item.totalQuestions} questions
                    </span>
                  </div>

                  <Link
                    to={`/assessments/${item._id}`}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-3.5 py-1.5 text-xs font-medium text-white transition-all hover:bg-[#1D4ED8] active:scale-[0.99]"
                  >
                    <span>Start</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Assessment History */}
      <section className="overflow-hidden rounded-lg border border-[#E7E5E0] bg-white">
        <div className="flex items-center justify-between border-b border-[#E7E5E0] px-6 py-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#6B7280]" strokeWidth={1.75} />
            <div>
              <h3 className="text-sm font-semibold text-[#111827]">Assessment History</h3>
              <p className="text-xs text-[#6B7280]">Your previous assessment attempts and scores.</p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E7E5E0] bg-[#FAF9F6] text-[11px] font-medium uppercase tracking-wider text-[#6B7280]">
              <tr>
                <th className="px-6 py-3">Assessment</th>
                <th className="px-6 py-3">Skill</th>
                <th className="px-6 py-3">Score</th>
                <th className="px-6 py-3">Correct</th>
                <th className="px-6 py-3">Completed</th>
                <th className="px-6 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EFEA]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-[#6B7280]">
                    Loading history...
                  </td>
                </tr>
              ) : results.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-[#6B7280]">
                    No assessment attempts yet. Start any assessment above to record your baseline.
                  </td>
                </tr>
              ) : (
                results.map((res) => (
                  <tr key={res._id} className="transition-colors hover:bg-[#FAF9F6]">
                    <td className="px-6 py-3.5 font-medium text-[#111827]">
                      {res.assessmentId?.title || 'Assessment'}
                    </td>
                    <td className="px-6 py-3.5 text-[#6B7280]">
                      {res.assessmentId?.skill?.name || '—'}
                    </td>
                    <td className="px-6 py-3.5 font-semibold tabular-nums text-[#111827]">
                      {res.score}%
                    </td>
                    <td className="px-6 py-3.5 tabular-nums text-[#4B5563]">
                      {res.correctAnswers} / {res.totalQuestions}
                    </td>
                    <td className="px-6 py-3.5 text-[#6B7280]">
                      {new Date(res.completedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Link
                        to={`/results/${res._id}`}
                        className="font-medium text-[#2563EB] hover:text-[#1D4ED8]"
                      >
                        View report
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
