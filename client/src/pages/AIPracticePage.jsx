import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Info,
  Lightbulb,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { aiApi } from '../services/api';

const DIFFICULTIES = ['easy', 'medium', 'hard'];
const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export default function AIPracticePage() {
  const [skills, setSkills] = useState([]);
  const [prioritySkills, setPrioritySkills] = useState([]);
  const [loadingInit, setLoadingInit] = useState(true);

  const [selectedSkill, setSelectedSkill] = useState('');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [numberOfQuestions, setNumberOfQuestions] = useState(3);

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const [explanations, setExplanations] = useState({});
  const [explainingIdx, setExplainingIdx] = useState(null);

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    aiApi
      .getSuggestions()
      .then((data) => {
        if (!mounted) return;
        const loadedSkills = data.skills || [];
        const priorities = data.prioritySkills || [];
        setSkills(loadedSkills);
        setPrioritySkills(priorities);

        const defaultSkill = priorities[0]?.skillName || loadedSkills[0]?.name || '';
        setSelectedSkill(defaultSkill);
        const skillObj = loadedSkills.find((s) => s.name === defaultSkill);
        setTopic(skillObj?.topics?.[0] || '');
      })
      .catch((err) => {
        if (mounted) {
          setError(err.response?.data?.message || 'Unable to load AI practice options.');
        }
      })
      .finally(() => {
        if (mounted) setLoadingInit(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const availableTopics = useMemo(() => {
    const skillObj = skills.find((s) => s.name === selectedSkill);
    return skillObj?.topics || [];
  }, [skills, selectedSkill]);

  const handleSkillChange = (nextSkill) => {
    setSelectedSkill(nextSkill);
    const skillObj = skills.find((s) => s.name === nextSkill);
    setTopic(skillObj?.topics?.[0] || '');
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitted(false);
    setAnswers({});
    setExplanations({});

    if (!selectedSkill || !topic.trim()) {
      setError('Please select a skill and enter a topic.');
      return;
    }

    setGenerating(true);
    try {
      const data = await aiApi.generateQuiz({
        skill: selectedSkill,
        topic: topic.trim(),
        difficulty,
        numberOfQuestions: Number(numberOfQuestions),
      });
      setQuiz(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to generate practice quiz.');
    } finally {
      setGenerating(false);
    }
  };

  const handleExplainAnswer = async (idx, q) => {
    setExplainingIdx(idx);
    try {
      const data = await aiApi.explainAnswer({
        question: q.questionText,
        options: q.options,
        selectedAnswer: answers[idx] || '',
        correctAnswer: q.correctAnswer,
        topic: quiz.topic,
      });
      setExplanations((prev) => ({ ...prev, [idx]: data }));
    } catch (err) {
      setExplanations((prev) => ({
        ...prev,
        [idx]: { error: err.response?.data?.message || 'Failed to load AI explanation.' },
      }));
    } finally {
      setExplainingIdx(null);
    }
  };

  const resetPractice = () => {
    setQuiz(null);
    setAnswers({});
    setSubmitted(false);
    setExplanations({});
    setError('');
  };

  const correctCount = useMemo(() => {
    if (!quiz?.questions) return 0;
    return quiz.questions.reduce(
      (sum, q, idx) => (answers[idx] === q.correctAnswer ? sum + 1 : sum),
      0
    );
  }, [quiz, answers]);

  if (loadingInit) {
    return (
      <div className="py-16 text-center text-xs text-[#6B7280]">
        Loading AI practice workspace...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-[#E7E5E0] pb-5">
        <p className="text-xs font-medium uppercase tracking-wider text-[#2563EB]">
          AI-Assisted Practice
        </p>
        <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#111827]">
          Targeted Practice Studio
        </h2>
        <p className="mt-1 text-sm text-[#6B7280]">
          Generate focused practice questions on weak topics without affecting your official assessment scores.
        </p>
      </div>

      {/* Practice Mode Separation Notice */}
      <div className="flex items-start gap-2.5 rounded-md border border-[#E7E5E0] bg-white px-4 py-3 text-xs text-[#4B5563]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
        <span>
          <strong className="font-medium text-[#111827]">Practice mode:</strong> AI-generated quizzes are for learning only and do not modify your official assessment scores or role skill gap benchmarks.
        </span>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Setup Form */}
      {!quiz && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleGenerate}
            className="space-y-5 rounded-lg border border-[#E7E5E0] bg-white p-6 lg:col-span-7"
          >
            <div>
              <h3 className="text-sm font-semibold text-[#111827]">Configure Practice Set</h3>
              <p className="mt-0.5 text-xs text-[#6B7280]">
                Choose a skill, topic, difficulty, and up to 5 questions.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ai-skill" className="block text-xs font-medium text-[#374151]">
                  Skill
                </label>
                <select
                  id="ai-skill"
                  value={selectedSkill}
                  onChange={(e) => handleSkillChange(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#E7E5E0] bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none"
                >
                  {skills.map((s) => (
                    <option key={s._id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ai-difficulty" className="block text-xs font-medium text-[#374151]">
                  Difficulty
                </label>
                <select
                  id="ai-difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#E7E5E0] bg-white px-3 py-2 text-sm capitalize text-[#111827] focus:border-[#2563EB] focus:outline-none"
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="ai-topic" className="block text-xs font-medium text-[#374151]">
                Topic
              </label>
              <input
                id="ai-topic"
                type="text"
                list="ai-topic-suggestions"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Normalization, Closures, Hooks & State"
                className="mt-1.5 w-full rounded-md border border-[#E7E5E0] bg-white px-3 py-2 text-sm text-[#111827] placeholder-[#9CA3AF] focus:border-[#2563EB] focus:outline-none"
                required
              />
              <datalist id="ai-topic-suggestions">
                {availableTopics.map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
              {availableTopics.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {availableTopics.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTopic(t)}
                      className={`rounded border px-2 py-0.5 text-[11px] transition-colors ${
                        topic === t
                          ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                          : 'border-[#E7E5E0] bg-[#FAF9F6] text-[#6B7280] hover:text-[#111827]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="ai-count" className="block text-xs font-medium text-[#374151]">
                Number of questions (max 5)
              </label>
              <select
                id="ai-count"
                value={numberOfQuestions}
                onChange={(e) => setNumberOfQuestions(Number(e.target.value))}
                className="mt-1.5 w-full rounded-md border border-[#E7E5E0] bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'question' : 'questions'}
                  </option>
                ))}
              </select>
            </div>

            <div className="border-t border-[#F1EFEA] pt-4">
              <button
                type="submit"
                disabled={generating}
                className="inline-flex items-center gap-2 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-all hover:bg-[#1D4ED8] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{generating ? 'Generating practice quiz...' : 'Generate practice quiz'}</span>
              </button>
            </div>
          </form>

          {/* Suggested Weak Skills */}
          <div className="rounded-lg border border-[#E7E5E0] bg-white lg:col-span-5">
            <div className="border-b border-[#E7E5E0] px-5 py-4">
              <h3 className="text-sm font-semibold text-[#111827]">
                Recommended Focus Areas
              </h3>
              <p className="mt-0.5 text-xs text-[#6B7280]">
                Based on your current skill gap analysis.
              </p>
            </div>

            {prioritySkills.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-[#6B7280]">
                No weak skills detected yet. Complete an official assessment or pick any skill on the left to practice.
              </div>
            ) : (
              <div className="divide-y divide-[#F1EFEA]">
                {prioritySkills.map((item) => (
                  <button
                    key={item.skillName}
                    type="button"
                    onClick={() => handleSkillChange(item.skillName)}
                    className="flex w-full items-center justify-between px-5 py-3.5 text-left transition-colors hover:bg-[#FAF9F6]"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#111827]">{item.skillName}</p>
                      <p className="mt-0.5 text-[11px] text-[#6B7280]">
                        {item.status} · {item.gap} pts below target
                      </p>
                    </div>
                    <span className="rounded border border-[#E7E5E0] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#2563EB]">
                      Select
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Active Practice Quiz */}
      {quiz && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 rounded-lg border border-[#E7E5E0] bg-white px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#111827]">
                {quiz.skill} — {quiz.topic}
              </h3>
              <p className="mt-0.5 text-xs capitalize text-[#6B7280]">
                Difficulty: {quiz.difficulty} · {quiz.questions.length} practice questions
              </p>
            </div>

            <div className="flex items-center gap-3">
              {submitted && (
                <span className="rounded border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-1 text-xs font-semibold tabular-nums text-[#111827]">
                  Practice Score: {correctCount} / {quiz.questions.length}
                </span>
              )}
              <button
                type="button"
                onClick={resetPractice}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E7E5E0] bg-white px-3 py-1.5 text-xs font-medium text-[#374151] hover:bg-[#FAF9F6]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Generate another set
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {quiz.questions.map((q, idx) => {
              const selected = answers[idx] || '';
              const isCorrect = selected === q.correctAnswer;
              const aiDetail = explanations[idx];

              return (
                <div
                  key={idx}
                  className="rounded-lg border border-[#E7E5E0] bg-white p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-medium text-[#111827]">
                      <span className="mr-2 font-mono text-xs text-[#9CA3AF]">
                        Q{idx + 1}
                      </span>
                      {q.questionText}
                    </p>
                    {submitted &&
                      (isCorrect ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      ) : (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                      ))}
                  </div>

                  <div className="mt-4 space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = selected === opt;
                      const isAnswer = opt === q.correctAnswer;

                      let rowStyle = 'border-[#E7E5E0] bg-white text-[#374151] hover:bg-[#FAF9F6]';
                      if (!submitted && isSelected) {
                        rowStyle = 'border-[#2563EB] bg-[#EFF6FF]/60 text-[#111827]';
                      } else if (submitted && isAnswer) {
                        rowStyle = 'border-emerald-300 bg-emerald-50/70 text-emerald-900';
                      } else if (submitted && isSelected && !isAnswer) {
                        rowStyle = 'border-rose-300 bg-rose-50/70 text-rose-900';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={submitted}
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [idx]: opt }))
                          }
                          className={`flex w-full items-center justify-between gap-3 rounded-md border px-4 py-2.5 text-left text-xs transition-colors ${rowStyle}`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-[11px] font-medium text-[#6B7280]">
                              {OPTION_LABELS[optIdx]}.
                            </span>
                            <span>{opt}</span>
                          </div>
                          {!submitted && isSelected && (
                            <Check className="h-3.5 w-3.5 text-[#2563EB]" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {submitted && (
                    <div className="mt-4 space-y-3 border-t border-[#F1EFEA] pt-4">
                      <p className="text-xs leading-relaxed text-[#4B5563]">
                        <strong className="font-medium text-[#111827]">Summary: </strong>
                        {q.explanation}
                      </p>

                      {!aiDetail ? (
                        <button
                          type="button"
                          disabled={explainingIdx === idx}
                          onClick={() => handleExplainAnswer(idx, q)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-[#E7E5E0] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#2563EB] hover:bg-[#EFECE6] disabled:opacity-50"
                        >
                          <Lightbulb className="h-3.5 w-3.5" />
                          <span>
                            {explainingIdx === idx
                              ? 'Generating AI explanation...'
                              : 'Get deeper AI explanation'}
                          </span>
                        </button>
                      ) : aiDetail.error ? (
                        <p className="text-xs text-rose-600">{aiDetail.error}</p>
                      ) : (
                        <div className="space-y-1.5 rounded-md border border-[#E7E5E0] bg-[#FAF9F6] p-3.5 text-xs text-[#374151]">
                          <p>
                            <strong className="text-[#111827]">Concept: </strong>
                            {aiDetail.explanation}
                          </p>
                          <p>
                            <strong className="text-[#111827]">Your choice: </strong>
                            {aiDetail.whySelected}
                          </p>
                          <p>
                            <strong className="text-[#111827]">Key takeaway: </strong>
                            {aiDetail.takeaway}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!submitted && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSubmitted(true)}
                className="rounded-md bg-[#2563EB] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#1D4ED8]"
              >
                Check practice answers
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
