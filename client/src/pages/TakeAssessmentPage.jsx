import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Send,
} from 'lucide-react';
import { assessmentApi } from '../services/api';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export default function TakeAssessmentPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [assessment, setAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submissionKey] = useState(() =>
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let mounted = true;

    const loadAssessment = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await assessmentApi.getAssessmentById(id);
        if (mounted) {
          setAssessment(data.assessment);
          setQuestions(data.questions || []);
          setCurrentIndex(0);
          setAnswers({});
        }
      } catch (err) {
        if (mounted) {
          setError(err.response?.data?.message || 'Unable to load assessment.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadAssessment();
    return () => {
      mounted = false;
    };
  }, [id]);

  const answeredCount = useMemo(
    () => Object.values(answers).filter((val) => Boolean(val)).length,
    [answers]
  );

  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;
  const progressPercent = totalQuestions
    ? Math.round(((currentIndex + 1) / totalQuestions) * 100)
    : 0;

  const handleSelectOption = (questionId, option) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));
  };

  const handleConfirmSubmit = async () => {
    setSubmitError('');
    setSubmitting(true);

    try {
      const formattedAnswers = questions.map((q) => ({
        questionId: q._id,
        selectedAnswer: answers[q._id] || '',
      }));

      const data = await assessmentApi.submitAssessment(id, {
        answers: formattedAnswers,
        submissionKey,
      });

      navigate(`/results/${data.result._id}`, { replace: true });
    } catch (err) {
      if (err.response?.status === 409 && err.response?.data?.resultId) {
        navigate(`/results/${err.response.data.resultId}`, { replace: true });
        return;
      }
      setSubmitError(err.response?.data?.message || 'Failed to submit assessment.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl py-16 text-center text-xs text-[#6B7280]">
        Loading assessment questions...
      </div>
    );
  }

  if (error || !assessment || totalQuestions === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-lg border border-[#E7E5E0] bg-white p-8 text-center">
        <AlertCircle className="mx-auto h-6 w-6 text-rose-500" />
        <p className="mt-3 text-sm font-medium text-[#111827]">
          {error || 'No questions found for this assessment.'}
        </p>
        <Link
          to="/assessments"
          className="mt-5 inline-flex items-center gap-1.5 rounded-md border border-[#E7E5E0] px-3.5 py-2 text-xs font-medium text-[#374151] hover:bg-[#FAF9F6]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to assessments
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Focused Assessment Header */}
      <div className="flex flex-col gap-4 border-b border-[#E7E5E0] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/assessments"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] hover:text-[#111827]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Exit assessment
          </Link>
          <h2 className="mt-2 text-lg font-semibold tracking-tight text-[#111827]">
            {assessment.title}
          </h2>
          <div className="mt-1 flex items-center gap-3 text-xs text-[#6B7280]">
            <span>{assessment.skill?.name}</span>
            <span className="text-[#D1D5DB]">•</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="h-3.5 w-3.5" />
              {assessment.duration} min
            </span>
            <span className="text-[#D1D5DB]">•</span>
            <span className="tabular-nums">
              {answeredCount} of {totalQuestions} answered
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowConfirmModal(true)}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-all hover:bg-[#1D4ED8] active:scale-[0.99]"
        >
          <Send className="h-3.5 w-3.5" />
          <span>Submit assessment</span>
        </button>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-[#6B7280] tabular-nums">
          <span>
            Question {currentIndex + 1} of {totalQuestions}
          </span>
          <span>{progressPercent}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE6]">
          <div
            className="h-full rounded-full bg-[#2563EB] transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Single Question Panel */}
      <div className="rounded-lg border border-[#E7E5E0] bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded border border-[#E7E5E0] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#374151]">
            {currentQuestion.topic}
          </span>
          <span className="text-[11px] font-medium capitalize text-[#6B7280]">
            {currentQuestion.difficulty}
          </span>
        </div>

        <h3 className="mt-4 text-base font-medium leading-relaxed text-[#111827]">
          {currentQuestion.questionText}
        </h3>

        <div className="mt-6 space-y-2.5">
          {currentQuestion.options.map((option, idx) => {
            const isSelected = answers[currentQuestion._id] === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => handleSelectOption(currentQuestion._id, option)}
                className={`flex w-full items-center justify-between gap-3 rounded-md border px-4 py-3.5 text-left text-sm transition-colors ${
                  isSelected
                    ? 'border-[#2563EB] bg-[#EFF6FF]/60 text-[#111827]'
                    : 'border-[#E7E5E0] bg-white text-[#374151] hover:border-[#D1D5DB] hover:bg-[#FAF9F6]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded border text-xs font-medium ${
                      isSelected
                        ? 'border-[#2563EB] bg-[#2563EB] text-white'
                        : 'border-[#E7E5E0] bg-[#FAF9F6] text-[#6B7280]'
                    }`}
                  >
                    {OPTION_LABELS[idx]}
                  </span>
                  <span>{option}</span>
                </div>
                {isSelected && <Check className="h-4 w-4 shrink-0 text-[#2563EB]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {questions.map((q, idx) => {
            const isCurrent = idx === currentIndex;
            const isAnswered = Boolean(answers[q._id]);
            return (
              <button
                key={q._id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`h-7 w-7 rounded text-xs font-medium tabular-nums transition-colors ${
                  isCurrent
                    ? 'bg-[#0B1120] text-white'
                    : isAnswered
                      ? 'border border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]'
                      : 'border border-[#E7E5E0] bg-white text-[#6B7280] hover:bg-[#FAF9F6]'
                }`}
                aria-label={`Go to question ${idx + 1}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            disabled={currentIndex === 0}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E7E5E0] bg-white px-3.5 py-2 text-xs font-medium text-[#374151] transition-colors hover:bg-[#FAF9F6] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Previous
          </button>

          {currentIndex < totalQuestions - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1))}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0B1120] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1E293B]"
            >
              Next
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowConfirmModal(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1D4ED8]"
            >
              Review &amp; Submit
              <Send className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1120]/50 px-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-submit-title"
        >
          <div className="w-full max-w-md rounded-lg border border-[#E7E5E0] bg-white p-6 shadow-lg">
            <h3 id="confirm-submit-title" className="text-base font-semibold text-[#111827]">
              Submit assessment?
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6B7280]">
              You have answered{' '}
              <strong className="font-semibold text-[#111827]">{answeredCount}</strong> of{' '}
              <strong className="font-semibold text-[#111827]">{totalQuestions}</strong> questions.
              {answeredCount < totalQuestions &&
                ' Unanswered questions will be marked as incorrect.'}
            </p>

            {submitError && (
              <div className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {submitError}
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                disabled={submitting}
                className="rounded-md border border-[#E7E5E0] bg-white px-3.5 py-2 text-xs font-medium text-[#374151] hover:bg-[#FAF9F6] disabled:opacity-60"
              >
                Continue reviewing
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Confirm & Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
