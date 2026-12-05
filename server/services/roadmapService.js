const { Roadmap } = require('../models/Roadmap');
const { RoadmapTask } = require('../models/RoadmapTask');
const { computeSkillGapAnalysis } = require('./skillGapService');

/**
 * Predefined rule-based learning task templates per skill.
 * Weak skills receive up to 3 tasks; Needs Improvement receive 2 tasks;
 * Not Assessed skills receive 1 diagnostic assessment task; Strong skills receive 0 tasks.
 */
const SKILL_TEMPLATES = {
  DSA: [
    {
      title: 'Master Big-O Complexity & Linear Structures',
      description: 'Review time/space complexity, arrays, stacks, queues, and linked list pointer techniques.',
      topic: 'Arrays & Linked Lists',
      estimatedHours: 3,
    },
    {
      title: 'Practice Binary Search Trees & Traversals',
      description: 'Implement in-order, pre-order, post-order traversals and analyze balanced vs. skewed BST height.',
      topic: 'Trees & BST',
      estimatedHours: 2.5,
    },
    {
      title: 'Solve Graph BFS/DFS & Dynamic Programming Problems',
      description: 'Practice BFS queue traversal, Dijkstra shortest paths, and memoization for overlapping subproblems.',
      topic: 'Graphs & Dynamic Programming',
      estimatedHours: 3.5,
    },
  ],
  DBMS: [
    {
      title: 'Review Normalization (1NF, 2NF, 3NF) & Keys',
      description: 'Eliminate partial and transitive dependencies and practice designing primary/foreign key schemas.',
      topic: 'Normalization',
      estimatedHours: 2,
    },
    {
      title: 'Practice SQL Joins, Grouping & Filtering',
      description: 'Write queries using LEFT JOIN, GROUP BY, and HAVING clauses on multi-table datasets.',
      topic: 'SQL Queries',
      estimatedHours: 2,
    },
    {
      title: 'Study ACID Transactions, Isolation Levels & B+ Tree Indexing',
      description: 'Understand dirty/phantom reads, isolation trade-offs, and how B+ Tree indexes speed up reads vs. writes.',
      topic: 'Transactions & Indexing',
      estimatedHours: 2.5,
    },
  ],
  JavaScript: [
    {
      title: 'Strengthen Scope, Closures & Lexical "this"',
      description: 'Trace lexical environments, closures, block scoping (const/let), and arrow function "this" binding.',
      topic: 'Scope & Closures',
      estimatedHours: 2,
    },
    {
      title: 'Master Async JavaScript & the Event Loop',
      description: 'Practice microtask vs. macrotask ordering, async/await, and Promise.all / Promise.allSettled.',
      topic: 'Async & Event Loop',
      estimatedHours: 2.5,
    },
    {
      title: 'Practice Immutable Array/Object Transformations',
      description: 'Use map, filter, reduce, shallow vs. deep object copying, and strict equality (===) patterns.',
      topic: 'Arrays & Objects',
      estimatedHours: 1.5,
    },
  ],
  React: [
    {
      title: 'Review React Hooks Rules, useState & useEffect',
      description: 'Practice functional state updates, dependency arrays, cleanup functions, and consistent hook ordering.',
      topic: 'Hooks & State',
      estimatedHours: 2,
    },
    {
      title: 'Build Controlled Forms & Keyed Lists',
      description: 'Practice lifting state up, controlled inputs, and choosing stable unique keys for list reconciliation.',
      topic: 'Rendering & Composition',
      estimatedHours: 2,
    },
    {
      title: 'Optimize Renders with useRef & useMemo',
      description: 'Learn when to persist mutable values with useRef and cache derived computations with useMemo.',
      topic: 'Performance & Refs',
      estimatedHours: 1.5,
    },
  ],
};

/**
 * Builds summary metrics from a list of RoadmapTask documents.
 */
function buildRoadmapSummary(tasks) {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length;
  const pendingTasks = tasks.filter((t) => t.status === 'pending').length;

  const totalEstimatedHours = tasks.reduce((sum, t) => sum + t.estimatedHours, 0);
  const remainingEstimatedHours = tasks
    .filter((t) => t.status !== 'completed')
    .reduce((sum, t) => sum + t.estimatedHours, 0);

  const completionPercentage =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return {
    totalTasks,
    completedTasks,
    inProgressTasks,
    pendingTasks,
    totalEstimatedHours,
    remainingEstimatedHours,
    completionPercentage,
  };
}

/**
 * Generates (or regenerates) an active personalized roadmap for a student
 * based on their current rule-based skill gap analysis.
 */
async function generateRoadmapForUser(user) {
  if (!user.targetRole) {
    const error = new Error('Please select a target job role in your profile before generating a roadmap.');
    error.statusCode = 400;
    throw error;
  }

  const analysis = await computeSkillGapAnalysis(user);

  // Build ordered task payloads from prioritized skills
  const taskPayloads = [];
  let orderCounter = 1;
  let priorityRank = 1;

  for (const skill of analysis.skills) {
    if (skill.status === 'Strong') {
      // Do not generate tasks for Strong skills
      continue;
    }

    if (skill.status === 'Not Assessed') {
      taskPayloads.push({
        skillId: skill.skillId,
        title: `Complete ${skill.skillName} Baseline Assessment`,
        description: `Take the ${skill.skillName} assessment to measure your current proficiency against the ${skill.targetScore}% role target.`,
        topic: 'Baseline Evaluation',
        priority: priorityRank,
        estimatedHours: 0.5,
        status: 'pending',
        order: orderCounter++,
      });
      priorityRank += 1;
      continue;
    }

    const templates = SKILL_TEMPLATES[skill.skillName] || [
      {
        title: `Practice Core ${skill.skillName} Concepts`,
        description: `Review foundational topics and complete practice exercises for ${skill.skillName}.`,
        topic: skill.skillName,
        estimatedHours: 2,
      },
    ];

    // Weak skills get full template set (3 tasks); Needs Improvement get top 2 tasks
    const selectedTemplates =
      skill.status === 'Weak' ? templates : templates.slice(0, 2);

    for (const tpl of selectedTemplates) {
      taskPayloads.push({
        skillId: skill.skillId,
        title: tpl.title,
        description: tpl.description,
        topic: tpl.topic,
        priority: priorityRank,
        estimatedHours: tpl.estimatedHours,
        status: 'pending',
        order: orderCounter++,
      });
    }

    priorityRank += 1;
  }

  // Archive any existing active roadmap before creating the new active roadmap
  await Roadmap.updateMany(
    { userId: user._id, status: 'active' },
    { $set: { status: 'archived' } }
  );

  const roadmap = await Roadmap.create({
    userId: user._id,
    targetRole: analysis.targetRole,
    generatedAt: new Date(),
    status: 'active',
  });

  let createdTasks = [];
  if (taskPayloads.length > 0) {
    const docsToInsert = taskPayloads.map((t) => ({
      ...t,
      roadmapId: roadmap._id,
    }));
    createdTasks = await RoadmapTask.insertMany(docsToInsert);
  }

  const populatedTasks = await RoadmapTask.find({ roadmapId: roadmap._id })
    .populate('skillId', 'name category')
    .sort({ order: 1 });

  return {
    roadmap,
    tasks: populatedTasks,
    summary: buildRoadmapSummary(populatedTasks),
    allSkillsStrong: taskPayloads.length === 0 && analysis.skills.length > 0,
  };
}

/**
 * Retrieves the active roadmap and its tasks for a student.
 */
async function getActiveRoadmapForUser(userId) {
  const roadmap = await Roadmap.findOne({ userId, status: 'active' });

  if (!roadmap) {
    return {
      roadmap: null,
      tasks: [],
      summary: null,
    };
  }

  const tasks = await RoadmapTask.find({ roadmapId: roadmap._id })
    .populate('skillId', 'name category')
    .sort({ order: 1 });

  return {
    roadmap,
    tasks,
    summary: buildRoadmapSummary(tasks),
  };
}

module.exports = {
  generateRoadmapForUser,
  getActiveRoadmapForUser,
  buildRoadmapSummary,
};
