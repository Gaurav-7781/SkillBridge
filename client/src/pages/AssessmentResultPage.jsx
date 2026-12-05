import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { resultApi } from '../services/api';

export default function AssessmentResultPage() {
  const { id } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAllReview, setShowAllReview] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadResult = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await resultApi.getResultById(id);
        if (mounted) {
          setResult(data.result);
        }
      } catch (err) {
        if (mounted) {
          setError(err.response?.data?.message || 'Unable to load assessment result.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadResult();
    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="py-16 text-center text-xs text-[#6B7280]">
        Loading assessment report...
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="mx-auto max-w-xl rounded-lg border border-[#E7E5E0] bg-white p-8 text-center">
        <p className="text-sm font-medium text-[#111827]">
          {error || 'Assessment result not found.'}
        </p>
        <Link
          to="/assessments"
          className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-[#E7E5E0] px-3.5 py-2 text-xs font-medium text-[#374151] hover:bg-[#FAF9F6]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to assessments
        </Link>
      </div>
    );
  }

  const incorrectItems = (result.answerReview || []).filter((item) => !item.isCorrect);
  const reviewItems = showAllReview ? result.answerReview || [] : incorrectItems;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#E7E5E0] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to="/assessments"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] hover:text-[#111827]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All assessments
          </Link>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#111827]">
            {result.assessmentId?.title || 'Assessment Report'}
          </h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            {result.assessmentId?.skill?.name} · Completed on{' '}
            {new Date(result.completedAt).toLocaleString()}
          </p>
        </div>

        {result.assessmentId?._id && (
          <Link
            to={`/assessments/${result.assessmentId._id}`}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E7E5E0] bg-white px-3.5 py-2 text-xs font-medium text-[#374151] transition-colors hover:bg-[#FAF9F6]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#6B7280]" />
            Retake assessment
          </Link>
        )}
      </div>

      {/* Score KPI Strip */}
      <section className="grid grid-cols-1 divide-y divide-[#E7E5E0] rounded-lg border border-[#E7E5E0] bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="p-6">
          <p className="text-xs font-medium text-[#6B7280]">Overall Score</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-[#111827]">
            {result.score}%
          </p>
          <p className="mt-1 text-xs text-[#9CA3AF]">
            {result.totalQuestions} total questions
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-[#6B7280]">Correct Answers</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-emerald-700">
            {result.correctAnswers}
          </p>
          <p className="mt-1 text-xs text-[#9CA3AF]">Verified on backend</p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-[#6B7280]">Incorrect Answers</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-rose-600">
            {result.incorrectAnswers}
          </p>
          <p className="mt-1 text-xs text-[#9CA3AF]">See explanations below</p>
        </div>
      </section>

      {/* Topic-wise Performance */}
      <section className="rounded-lg border border-[#E7E5E0] bg-white p-6">
        <h3 className="text-sm font-semibold text-[#111827]">Topic-Wise Performance</h3>
        <p className="mt-0.5 text-xs text-[#6B7280]">
          Breakdown of accuracy across topics covered in this assessment.
        </p>

        <div className="mt-5 space-y-4">
          {(result.topicScores || []).map((topic) => (
            <div key={topic.topic} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#111827]">{topic.topic}</span>
                <span className="tabular-nums text-[#4B5563]">
                  {topic.correct} / {topic.total} ({topic.percentage}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFECE6]">
                <div
                  className="h-full rounded-full bg-[#2563EB]"
                  style={{ width: `${topic.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Explanations for Incorrect Answers (with toggle for all) */}
      <section className="rounded-lg border border-[#E7E5E0] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#E7E5E0] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#111827]">
              {showAllReview ? 'Full Question Review' : 'Explanations for Incorrect Answers'}
            </h3>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              {incorrectItems.length === 0
                ? 'All questions answered correctly.'
                : `${incorrectItems.length} question(s) missed in this attempt.`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAllReview((prev) => !prev)}
            className="self-start rounded-md border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#374151] hover:bg-[#EFECE6] sm:self-auto"
          >
            {showAllReview ? 'Show missed only' : 'Show all questions'}
          </button>
        </div>

        <div className="divide-y divide-[#F1EFEA]">
          {reviewItems.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-600" />
              <p className="mt-2 text-xs font-medium text-[#111827]">
                Perfect score — no incorrect answers to review.
              </p>
            </div>
          ) : (
            reviewItems.map((item, idx) => (
              <div key={item.questionId || idx} className="space-y-3 px-6 py-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    {item.isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    )}
                    <p className="text-sm font-medium text-[#111827]">{item.questionText}</p>
                  </div>
                  <span className="shrink-0 rounded border border-[#E7E5E0] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#6B7280]">
                    {item.topic}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2 pl-6.5 text-xs sm:grid-cols-2">
                  <div className="rounded-md border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2">
                    <span className="text-[#6B7280]">Your answer: </span>
                    <span
                      className={`font-medium ${
                        item.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {item.selectedAnswer || 'Not answered'}
                    </span>
                  </div>
                  <div className="rounded-md border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-2">
                    <span className="text-[#6B7280]">Correct answer: </span>
                    <span className="font-medium text-emerald-700">{item.correctAnswer}</span>
                  </div>
                </div>

                <p className="pl-6.5 text-xs leading-relaxed text-[#4B5563]">
                  <strong className="font-medium text-[#111827]">Explanation: </strong>
                  {item.explanation}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
