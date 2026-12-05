import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Map as MapIcon,
  Play,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { roadmapApi } from '../services/api';

const STATUS_STYLES = {
  pending: 'border-[#E7E5E0] bg-[#FAF9F6] text-[#6B7280]',
  in_progress: 'border-blue-200 bg-blue-50 text-blue-700',
  completed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

const STATUS_LABELS = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
};

export default function RoadmapPage() {
  const { user } = useAuth();
  const [roadmap, setRoadmap] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const loadRoadmap = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await roadmapApi.getMyRoadmap();
        if (mounted) {
          setRoadmap(data.roadmap);
          setTasks(data.tasks || []);
          setSummary(data.summary);
        }
      } catch (err) {
        if (mounted) {
          setError(err.response?.data?.message || 'Unable to load learning roadmap.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadRoadmap();
    return () => {
      mounted = false;
    };
  }, []);

  const handleGenerate = async () => {
    setError('');
    setGenerating(true);
    try {
      const data = await roadmapApi.generateRoadmap();
      setRoadmap(data.roadmap);
      setTasks(data.tasks || []);
      setSummary(data.summary);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate learning roadmap.');
    } finally {
      setGenerating(false);
    }
  };

  const handleStatusChange = async (taskId, nextStatus) => {
    setError('');
    setUpdatingTaskId(taskId);
    try {
      const data = await roadmapApi.updateTaskStatus(taskId, nextStatus);
      setTasks((prev) => prev.map((t) => (t._id === taskId ? data.task : t)));
      setSummary(data.summary);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task status.');
    } finally {
      setUpdatingTaskId(null);
    }
  };

  // Group tasks by prioritized skill while preserving backend priority order
  const skillGroups = useMemo(() => {
    const groups = [];
    const bySkillId = new Map();

    for (const task of tasks) {
      const skillId = task.skillId?._id || 'unknown';
      const skillName = task.skillId?.name || 'Skill';
      if (!bySkillId.has(skillId)) {
        const group = {
          skillId,
          skillName,
          priority: task.priority,
          tasks: [],
        };
        bySkillId.set(skillId, group);
        groups.push(group);
      }
      bySkillId.get(skillId).tasks.push(task);
    }

    return groups;
  }, [tasks]);

  if (loading) {
    return (
      <div className="py-16 text-center text-xs text-[#6B7280]">
        Loading personalized learning roadmap...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#E7E5E0] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#2563EB]">
            Study Plan
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#111827]">
            Personalized Learning Roadmap
          </h2>
          <p className="mt-1 text-sm text-[#6B7280]">
            {roadmap ? (
              <>
                Tailored for <strong className="font-medium text-[#111827]">{roadmap.targetRole}</strong>
                {' · '}Generated on {new Date(roadmap.generatedAt).toLocaleDateString()}
              </>
            ) : (
              'Structured learning tasks prioritized from your latest skill gap analysis.'
            )}
          </p>
        </div>

        {user?.targetRole && (
          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white transition-all hover:bg-[#1D4ED8] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${generating ? 'animate-spin' : ''}`} />
            <span>
              {generating
                ? 'Generating...'
                : roadmap
                  ? 'Regenerate roadmap'
                  : 'Generate roadmap'}
            </span>
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Empty State: No Target Role */}
      {!user?.targetRole && !roadmap && (
        <div className="rounded-lg border border-[#E7E5E0] bg-white p-10 text-center">
          <Briefcase className="mx-auto h-6 w-6 text-[#9CA3AF]" strokeWidth={1.6} />
          <h3 className="mt-3 text-sm font-semibold text-[#111827]">
            Target role required
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#6B7280]">
            Select your target placement role in your profile so SkillBridge can prioritize your learning roadmap.
          </p>
          <Link
            to="/profile"
            className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8]"
          >
            Select target role
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Empty State: Target Role Set, No Roadmap Yet */}
      {user?.targetRole && !roadmap && (
        <div className="rounded-lg border border-dashed border-[#E2DFD9] bg-white p-10 text-center">
          <MapIcon className="mx-auto h-6 w-6 text-[#9CA3AF]" strokeWidth={1.6} />
          <h3 className="mt-3 text-sm font-semibold text-[#111827]">
            No active roadmap generated yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#6B7280]">
            Generate a personalized study plan based on your current skill gaps for{' '}
            <strong className="font-medium text-[#111827]">{user.targetRole}</strong>.
          </p>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating}
            className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-60"
          >
            {generating ? 'Generating...' : 'Generate my roadmap'}
          </button>
        </div>
      )}

      {/* Active Roadmap Content */}
      {roadmap && summary && (
        <>
          {/* Summary Strip */}
          <section className="grid grid-cols-1 divide-y divide-[#E7E5E0] rounded-lg border border-[#E7E5E0] bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            <div className="p-5">
              <p className="text-xs font-medium text-[#6B7280]">Overall Completion</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#111827]">
                {summary.completionPercentage}%
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE6]">
                <div
                  className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                  style={{ width: `${summary.completionPercentage}%` }}
                />
              </div>
            </div>

            <div className="p-5">
              <p className="text-xs font-medium text-[#6B7280]">Tasks Completed</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#111827]">
                {summary.completedTasks} / {summary.totalTasks}
              </p>
              <p className="mt-1 text-xs text-[#9CA3AF]">
                {summary.inProgressTasks} in progress · {summary.pendingTasks} pending
              </p>
            </div>

            <div className="p-5">
              <p className="text-xs font-medium text-[#6B7280]">Remaining Study Time</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#111827]">
                {summary.remainingEstimatedHours}h
              </p>
              <p className="mt-1 text-xs text-[#9CA3AF]">
                of {summary.totalEstimatedHours}h total estimated
              </p>
            </div>

            <div className="p-5">
              <p className="text-xs font-medium text-[#6B7280]">Prioritized Skills</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-[#111827]">
                {skillGroups.length}
              </p>
              <p className="mt-1 text-xs text-[#9CA3AF]">
                Ordered by role importance &amp; gap
              </p>
            </div>
          </section>

          {/* All Skills Strong Empty State */}
          {tasks.length === 0 ? (
            <div className="rounded-lg border border-[#E7E5E0] bg-white p-10 text-center">
              <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-600" />
              <h3 className="mt-3 text-sm font-semibold text-[#111827]">
                All target role benchmarks met
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#6B7280]">
                Every required skill for {roadmap.targetRole} is currently rated Strong. Continue practicing assessments to maintain your readiness.
              </p>
            </div>
          ) : (
            /* Prioritized Skill Task Lists */
            <div className="space-y-6">
              {skillGroups.map((group) => {
                const groupCompleted = group.tasks.filter((t) => t.status === 'completed').length;
                return (
                  <section
                    key={group.skillId}
                    className="overflow-hidden rounded-lg border border-[#E7E5E0] bg-white"
                  >
                    <div className="flex items-center justify-between border-b border-[#E7E5E0] bg-[#FAF9F6] px-6 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-[11px] font-medium text-[#9CA3AF]">
                          P{group.priority}
                        </span>
                        <h3 className="text-sm font-semibold text-[#111827]">
                          {group.skillName}
                        </h3>
                      </div>
                      <span className="text-xs tabular-nums text-[#6B7280]">
                        {groupCompleted} / {group.tasks.length} completed
                      </span>
                    </div>

                    <div className="divide-y divide-[#F1EFEA]">
                      {group.tasks.map((task) => {
                        const isUpdating = updatingTaskId === task._id;
                        const isCompleted = task.status === 'completed';
                        return (
                          <div
                            key={task._id}
                            className="flex flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="space-y-1.5 sm:max-w-2xl">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-[11px] text-[#9CA3AF]">
                                  #{String(task.order).padStart(2, '0')}
                                </span>
                                <h4
                                  className={`text-sm font-medium ${
                                    isCompleted
                                      ? 'text-[#6B7280] line-through'
                                      : 'text-[#111827]'
                                  }`}
                                >
                                  {task.title}
                                </h4>
                                <span className="rounded border border-[#E7E5E0] bg-[#FAF9F6] px-2 py-0.5 text-[11px] text-[#4B5563]">
                                  {task.topic}
                                </span>
                              </div>
                              <p className="text-xs leading-relaxed text-[#6B7280]">
                                {task.description}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
                              <span className="inline-flex items-center gap-1 text-xs tabular-nums text-[#6B7280]">
                                <Clock className="h-3.5 w-3.5 text-[#9CA3AF]" />
                                {task.estimatedHours}h
                              </span>

                              <span
                                className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium ${
                                  STATUS_STYLES[task.status]
                                }`}
                              >
                                {STATUS_LABELS[task.status]}
                              </span>

                              <div className="flex items-center gap-1.5">
                                {task.status === 'pending' && (
                                  <button
                                    type="button"
                                    disabled={isUpdating}
                                    onClick={() => handleStatusChange(task._id, 'in_progress')}
                                    className="inline-flex items-center gap-1 rounded-md border border-[#E7E5E0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#374151] hover:bg-[#FAF9F6] disabled:opacity-50"
                                  >
                                    <Play className="h-3 w-3" />
                                    Start
                                  </button>
                                )}

                                {!isCompleted ? (
                                  <button
                                    type="button"
                                    disabled={isUpdating}
                                    onClick={() => handleStatusChange(task._id, 'completed')}
                                    className="inline-flex items-center gap-1 rounded-md bg-[#2563EB] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-50"
                                  >
                                    <Check className="h-3 w-3" />
                                    Mark completed
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={isUpdating}
                                    onClick={() => handleStatusChange(task._id, 'pending')}
                                    className="inline-flex items-center gap-1 rounded-md border border-[#E7E5E0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#6B7280] hover:bg-[#FAF9F6] disabled:opacity-50"
                                  >
                                    <RotateCcw className="h-3 w-3" />
                                    Reopen
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
