const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Skill = require('../models/Skill');
const Assessment = require('../models/Assessment');
const Question = require('../models/Question');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const SEED_DATA = [
  {
    skill: {
      name: 'DBMS',
      category: 'Core CS',
      description: 'Relational database design, SQL querying, normalization, and transactions.',
    },
    assessment: {
      title: 'DBMS Fundamentals & SQL',
      description: 'Evaluates core database concepts including normalization, indexing, joins, and ACID properties.',
      duration: 15,
    },
    questions: [
      {
        topic: 'Normalization',
        difficulty: 'easy',
        questionText: 'Which normal form eliminates partial dependencies on a composite primary key?',
        options: ['First Normal Form (1NF)', 'Second Normal Form (2NF)', 'Third Normal Form (3NF)', 'Boyce-Codd Normal Form (BCNF)'],
        correctAnswer: 'Second Normal Form (2NF)',
        explanation: '2NF requires the table to be in 1NF and have no partial dependency of any non-prime attribute on a proper subset of a candidate key.',
      },
      {
        topic: 'Normalization',
        difficulty: 'medium',
        questionText: 'A relation is in Third Normal Form (3NF) if it is in 2NF and has no:',
        options: ['Composite keys', 'Multivalued attributes', 'Transitive dependencies', 'Foreign keys'],
        correctAnswer: 'Transitive dependencies',
        explanation: '3NF removes transitive dependencies where a non-prime attribute depends on another non-prime attribute.',
      },
      {
        topic: 'Transactions & ACID',
        difficulty: 'easy',
        questionText: 'Which ACID property guarantees that a transaction either completes fully or leaves no partial changes?',
        options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'],
        correctAnswer: 'Atomicity',
        explanation: 'Atomicity ensures all-or-nothing execution of a transaction: either every operation succeeds or all are rolled back.',
      },
      {
        topic: 'Transactions & ACID',
        difficulty: 'medium',
        questionText: 'Which isolation anomaly occurs when a transaction reads uncommitted changes from another transaction that later rolls back?',
        options: ['Lost update', 'Dirty read', 'Phantom read', 'Deadlock'],
        correctAnswer: 'Dirty read',
        explanation: 'A dirty read happens when Transaction A reads data written by Transaction B before B commits and B subsequently rolls back.',
      },
      {
        topic: 'Transactions & ACID',
        difficulty: 'hard',
        questionText: 'Which SQL isolation level prevents dirty reads and non-repeatable reads, but may still allow phantom reads in standard SQL?',
        options: ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'],
        correctAnswer: 'REPEATABLE READ',
        explanation: 'In the SQL standard, REPEATABLE READ prevents dirty and non-repeatable reads, while SERIALIZABLE also prevents phantom reads.',
      },
      {
        topic: 'SQL Queries',
        difficulty: 'easy',
        questionText: 'Which SQL clause is used to filter aggregated groups created by GROUP BY?',
        options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
        correctAnswer: 'HAVING',
        explanation: 'WHERE filters individual rows before grouping, whereas HAVING filters groups after GROUP BY aggregation.',
      },
      {
        topic: 'SQL Queries',
        difficulty: 'medium',
        questionText: 'What does a LEFT JOIN return when there is no matching row in the right table?',
        options: ['Excludes the left table row', 'Throws a foreign key error', 'Returns the left row with NULLs for right columns', 'Returns a Cartesian product'],
        correctAnswer: 'Returns the left row with NULLs for right columns',
        explanation: 'LEFT JOIN preserves all rows from the left table and fills unmatched right-table columns with NULL.',
      },
      {
        topic: 'Indexing & Keys',
        difficulty: 'easy',
        questionText: 'Which key uniquely identifies each record in a table and cannot contain NULL values?',
        options: ['Foreign Key', 'Primary Key', 'Composite Index', 'Check Constraint'],
        correctAnswer: 'Primary Key',
        explanation: 'A Primary Key enforces both uniqueness and NOT NULL on the identifying column(s).',
      },
      {
        topic: 'Indexing & Keys',
        difficulty: 'medium',
        questionText: 'Which data structure is most commonly used by relational databases for general-purpose table indexes?',
        options: ['Stack', 'B+ Tree', 'Circular Queue', 'Adjacency Matrix'],
        correctAnswer: 'B+ Tree',
        explanation: 'B+ Trees keep keys sorted, support efficient equality and range queries, and minimize disk I/O with high branching factors.',
      },
      {
        topic: 'Indexing & Keys',
        difficulty: 'hard',
        questionText: 'What is a primary trade-off of adding many indexes to a write-heavy table?',
        options: ['SELECT queries become slower', 'INSERT, UPDATE, and DELETE operations become slower', 'Primary keys stop working', 'Normalization is violated'],
        correctAnswer: 'INSERT, UPDATE, and DELETE operations become slower',
        explanation: 'Every write operation must also update each relevant index structure, increasing write latency and storage overhead.',
      },
    ],
  },
  {
    skill: {
      name: 'JavaScript',
      category: 'Programming',
      description: 'Core JavaScript language mechanics, closures, asynchronous execution, and ES6+.',
    },
    assessment: {
      title: 'Modern JavaScript Proficiency',
      description: 'Assesses understanding of scope, closures, event loop, promises, and array/object semantics.',
      duration: 15,
    },
    questions: [
      {
        topic: 'Scope & Closures',
        difficulty: 'easy',
        questionText: 'Which keyword declares a block-scoped variable that cannot be reassigned?',
        options: ['var', 'let', 'const', 'static'],
        correctAnswer: 'const',
        explanation: 'const is block-scoped and prevents reassignment of the variable binding (though object properties remain mutable).',
      },
      {
        topic: 'Scope & Closures',
        difficulty: 'medium',
        questionText: 'What is a closure in JavaScript?',
        options: [
          'A function that has no return statement',
          'A function bundled with references to its lexical environment',
          'A block of code inside a try/catch statement',
          'An immediately invoked class constructor',
        ],
        correctAnswer: 'A function bundled with references to its lexical environment',
        explanation: 'A closure allows an inner function to retain access to variables from its outer lexical scope even after the outer function has returned.',
      },
      {
        topic: 'Async & Event Loop',
        difficulty: 'medium',
        questionText: 'In the JavaScript event loop, which queue has higher priority after the call stack empties?',
        options: ['Macrotask queue (setTimeout)', 'Microtask queue (Promise.then)', 'Animation frame queue', 'Network I/O queue'],
        correctAnswer: 'Microtask queue (Promise.then)',
        explanation: 'All pending microtasks (such as Promise callbacks) are drained before the event loop picks the next macrotask like setTimeout.',
      },
      {
        topic: 'Async & Event Loop',
        difficulty: 'easy',
        questionText: 'What does an async function always return?',
        options: ['A synchronous value', 'A Promise', 'A Generator', 'undefined'],
        correctAnswer: 'A Promise',
        explanation: 'Every async function implicitly wraps its return value (or thrown error) in a Promise.',
      },
      {
        topic: 'Async & Event Loop',
        difficulty: 'hard',
        questionText: 'Which Promise combinator settles as soon as all promises fulfill OR any single promise rejects?',
        options: ['Promise.allSettled', 'Promise.race', 'Promise.all', 'Promise.any'],
        correctAnswer: 'Promise.all',
        explanation: 'Promise.all short-circuits and rejects immediately if any input promise rejects; otherwise it resolves with an array of all results.',
      },
      {
        topic: 'Types & Equality',
        difficulty: 'easy',
        questionText: 'What is the result of typeof null in JavaScript?',
        options: ['"null"', '"undefined"', '"object"', '"boolean"'],
        correctAnswer: '"object"',
        explanation: 'Due to a historical quirk from the first version of JavaScript, typeof null evaluates to "object".',
      },
      {
        topic: 'Types & Equality',
        difficulty: 'medium',
        questionText: 'How does the strict equality operator (===) differ from loose equality (==)?',
        options: [
          '=== performs type coercion before comparing',
          '=== checks both value and type without coercion',
          '=== only works on primitive numbers',
          'There is no difference in ES6+',
        ],
        correctAnswer: '=== checks both value and type without coercion',
        explanation: 'Strict equality (===) returns false if the operands have different types, avoiding implicit type coercion.',
      },
      {
        topic: 'Arrays & Objects',
        difficulty: 'easy',
        questionText: 'Which Array method creates a new array by transforming every element without mutating the original array?',
        options: ['forEach', 'splice', 'map', 'push'],
        correctAnswer: 'map',
        explanation: 'Array.prototype.map returns a new array of the same length containing the transformed elements.',
      },
      {
        topic: 'Arrays & Objects',
        difficulty: 'medium',
        questionText: 'What does the spread operator ({ ...obj }) perform on a nested object?',
        options: ['A deep clone of all nested levels', 'A shallow copy of own enumerable properties', 'Freezes the object recursively', 'Converts keys to Symbols'],
        correctAnswer: 'A shallow copy of own enumerable properties',
        explanation: 'Object spread copies top-level own enumerable properties; nested objects still share references.',
      },
      {
        topic: 'This & Prototypes',
        difficulty: 'hard',
        questionText: 'How is the value of "this" determined inside an arrow function?',
        options: [
          'By how the function is called at runtime',
          'Lexically inherited from the enclosing scope',
          'Always bound to window or globalThis',
          'Passed as the first argument automatically',
        ],
        correctAnswer: 'Lexically inherited from the enclosing scope',
        explanation: 'Arrow functions do not have their own "this" binding; they capture "this" from the surrounding lexical context.',
      },
    ],
  },
  {
    skill: {
      name: 'React',
      category: 'Frontend',
      description: 'Component architecture, hooks, state management, and rendering lifecycle.',
    },
    assessment: {
      title: 'React Component & Hooks Assessment',
      description: 'Tests practical knowledge of JSX, state, effects, keys, and performance patterns.',
      duration: 15,
    },
    questions: [
      {
        topic: 'Hooks & State',
        difficulty: 'easy',
        questionText: 'When updating state based on the previous state value in useState, what is the recommended pattern?',
        options: [
          'Mutate the state variable directly',
          'Pass a functional updater: setCount(prev => prev + 1)',
          'Call useState inside a conditional',
          'Force a page reload',
        ],
        correctAnswer: 'Pass a functional updater: setCount(prev => prev + 1)',
        explanation: 'A functional updater receives the latest queued state, preventing stale-closure bugs during batched updates.',
      },
      {
        topic: 'Hooks & State',
        difficulty: 'medium',
        questionText: 'When does a useEffect hook with an empty dependency array ([]) run?',
        options: [
          'On every re-render',
          'Only once after the initial mount (and cleanup on unmount)',
          'Before the DOM is painted on every state change',
          'Never',
        ],
        correctAnswer: 'Only once after the initial mount (and cleanup on unmount)',
        explanation: 'An empty dependency array tells React the effect does not depend on any props or state, so it runs on mount and cleans up on unmount.',
      },
      {
        topic: 'Hooks & State',
        difficulty: 'hard',
        questionText: 'Why must React hooks never be called inside loops, conditions, or nested functions?',
        options: [
          'Babel cannot transpile them',
          'React relies on consistent hook call order across renders',
          'Hooks only work in class components',
          'It causes infinite network requests',
        ],
        correctAnswer: 'React relies on consistent hook call order across renders',
        explanation: 'React tracks hook state by call index on each render; conditional calls shift the order and corrupt state associations.',
      },
      {
        topic: 'Rendering & Lists',
        difficulty: 'easy',
        questionText: 'Why should each item in a rendered React list have a stable, unique "key" prop?',
        options: [
          'To style the item with CSS',
          'To help React identify which items changed, were added, or removed',
          'To automatically sort the array',
          'To encrypt component props',
        ],
        correctAnswer: 'To help React identify which items changed, were added, or removed',
        explanation: 'Stable keys allow React reconciliation to preserve component state and avoid unnecessary DOM mutations.',
      },
      {
        topic: 'Rendering & Lists',
        difficulty: 'medium',
        questionText: 'What is the primary drawback of using array index as the key prop in a list that can be reordered or filtered?',
        options: [
          'React throws a syntax error',
          'Component state and DOM nodes can become mismatched with items',
          'The list cannot render more than 10 items',
          'CSS classes stop applying',
        ],
        correctAnswer: 'Component state and DOM nodes can become mismatched with items',
        explanation: 'When items shift positions, index keys stay tied to positions rather than data identity, causing stale UI or input state.',
      },
      {
        topic: 'Props & Composition',
        difficulty: 'easy',
        questionText: 'Which statement accurately describes React props?',
        options: [
          'Props are mutable inside the child component',
          'Props are read-only inputs passed from parent to child',
          'Props are stored in localStorage automatically',
          'Props bypass re-rendering',
        ],
        correctAnswer: 'Props are read-only inputs passed from parent to child',
        explanation: 'React enforces one-way data flow; components must treat received props as immutable.',
      },
      {
        topic: 'Props & Composition',
        difficulty: 'medium',
        questionText: 'What is "lifting state up" in React?',
        options: [
          'Moving shared state to the closest common ancestor component',
          'Storing all variables on window',
          'Converting a functional component to a class',
          'Using useRef instead of useState',
        ],
        correctAnswer: 'Moving shared state to the closest common ancestor component',
        explanation: 'Lifting state up keeps sibling components synchronized via a single source of truth.',
      },
      {
        topic: 'Performance & Refs',
        difficulty: 'medium',
        questionText: 'How does updating useRef().current differ from updating useState?',
        options: [
          'useRef triggers an immediate re-render',
          'useRef persists a mutable value across renders without triggering a re-render',
          'useRef resets to initialValue on every render',
          'useRef only stores strings',
        ],
        correctAnswer: 'useRef persists a mutable value across renders without triggering a re-render',
        explanation: 'useRef returns a mutable ref object whose .current property persists without causing component re-renders when changed.',
      },
      {
        topic: 'Performance & Refs',
        difficulty: 'hard',
        questionText: 'When is useMemo most appropriate?',
        options: [
          'For every single variable in a component',
          'To cache an expensive derived calculation between renders unless dependencies change',
          'To perform API calls on mount',
          'To replace useEffect cleanup functions',
        ],
        correctAnswer: 'To cache an expensive derived calculation between renders unless dependencies change',
        explanation: 'useMemo avoids recomputing costly derived values when its dependency array has not changed.',
      },
      {
        topic: 'Forms & Events',
        difficulty: 'easy',
        questionText: 'What characterizes a "controlled component" input in React?',
        options: [
          'Its value is managed directly by the DOM without React state',
          'Its value is driven by React state and updated via onChange',
          'It cannot accept user keyboard input',
          'It uses innerHTML',
        ],
        correctAnswer: 'Its value is driven by React state and updated via onChange',
        explanation: 'In a controlled component, React state is the single source of truth for the input value.',
      },
    ],
  },
  {
    skill: {
      name: 'DSA',
      category: 'Problem Solving',
      description: 'Data structures, algorithmic complexity, recursion, trees, and graphs.',
    },
    assessment: {
      title: 'Data Structures & Algorithms',
      description: 'Evaluates Big-O complexity, linear structures, hashing, trees, and graph traversal.',
      duration: 15,
    },
    questions: [
      {
        topic: 'Complexity Analysis',
        difficulty: 'easy',
        questionText: 'What is the worst-case time complexity of binary search on a sorted array of n elements?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctAnswer: 'O(log n)',
        explanation: 'Binary search halves the search interval at each step, resulting in O(log n) comparisons.',
      },
      {
        topic: 'Complexity Analysis',
        difficulty: 'medium',
        questionText: 'What is the average-case time complexity of looking up a key in a well-sized hash table?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
        correctAnswer: 'O(1)',
        explanation: 'With a good hash function and low load factor, hash table lookups take constant O(1) expected time.',
      },
      {
        topic: 'Arrays & Linked Lists',
        difficulty: 'easy',
        questionText: 'Which data structure follows the Last-In, First-Out (LIFO) principle?',
        options: ['Queue', 'Stack', 'Min-Heap', 'Linked List'],
        correctAnswer: 'Stack',
        explanation: 'A stack pushes and pops elements from the same end, following Last-In, First-Out ordering.',
      },
      {
        topic: 'Arrays & Linked Lists',
        difficulty: 'medium',
        questionText: 'Which algorithm detects a cycle in a singly linked list using O(1) extra space?',
        options: [
          'Breadth-First Search with a visited set',
          'Floyd’s tortoise and hare (slow/fast pointers)',
          'Merge Sort',
          'Topological Sort',
        ],
        correctAnswer: 'Floyd’s tortoise and hare (slow/fast pointers)',
        explanation: 'Advancing one pointer by 1 step and another by 2 steps guarantees they meet if a cycle exists, using O(1) space.',
      },
      {
        topic: 'Trees & BST',
        difficulty: 'easy',
        questionText: 'Which traversal of a Binary Search Tree (BST) visits nodes in ascending sorted order?',
        options: ['Pre-order', 'In-order', 'Post-order', 'Level-order'],
        correctAnswer: 'In-order',
        explanation: 'In-order traversal visits Left -> Root -> Right, which yields keys in non-decreasing order for a BST.',
      },
      {
        topic: 'Trees & BST',
        difficulty: 'medium',
        questionText: 'What is the worst-case height of an unbalanced Binary Search Tree with n nodes?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctAnswer: 'O(n)',
        explanation: 'Inserting sorted elements into an unbalanced BST produces a skewed chain of height n.',
      },
      {
        topic: 'Graphs',
        difficulty: 'easy',
        questionText: 'Which data structure is used to implement Breadth-First Search (BFS) on a graph?',
        options: ['Stack', 'Queue', 'Priority Queue', 'Disjoint Set'],
        correctAnswer: 'Queue',
        explanation: 'BFS explores vertices level by level in FIFO order, which naturally uses a queue.',
      },
      {
        topic: 'Graphs',
        difficulty: 'medium',
        questionText: 'Which algorithm finds shortest paths from a single source in a graph with non-negative edge weights?',
        options: ['Dijkstra’s algorithm', 'Kruskal’s algorithm', 'DFS', 'QuickSort'],
        correctAnswer: 'Dijkstra’s algorithm',
        explanation: 'Dijkstra’s algorithm greedily relaxes shortest known distances using a min-priority queue for non-negative edge weights.',
      },
      {
        topic: 'Sorting & Searching',
        difficulty: 'medium',
        questionText: 'Which sorting algorithm guarantees O(n log n) worst-case time complexity and is stable?',
        options: ['QuickSort', 'Bubble Sort', 'Merge Sort', 'Selection Sort'],
        correctAnswer: 'Merge Sort',
        explanation: 'Merge Sort consistently runs in O(n log n) worst-case time and preserves relative order of equal elements.',
      },
      {
        topic: 'Dynamic Programming',
        difficulty: 'hard',
        questionText: 'Which two properties indicate a problem is well-suited for Dynamic Programming?',
        options: [
          'Greedy choice and random sampling',
          'Overlapping subproblems and optimal substructure',
          'Bipartite structure and zero cycles',
          'Constant space and O(1) input size',
        ],
        correctAnswer: 'Overlapping subproblems and optimal substructure',
        explanation: 'Dynamic Programming caches solutions to recurring subproblems (overlapping subproblems) to build optimal solutions from smaller optimal parts.',
      },
    ],
  },
];

async function seedDatabase() {
  if (!process.env.MONGO_URI) {
    console.error('[Seed] MONGO_URI is missing in server/.env');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  console.log('[Seed] Connected to MongoDB.');

  for (const entry of SEED_DATA) {
    const skill = await Skill.findOneAndUpdate(
      { name: entry.skill.name },
      { $set: entry.skill },
      { upsert: true, returnDocument: 'after', runValidators: true }
    );

    const assessment = await Assessment.findOneAndUpdate(
      { title: entry.assessment.title, skill: skill._id },
      {
        $set: {
          ...entry.assessment,
          skill: skill._id,
          totalQuestions: entry.questions.length,
          isActive: true,
        },
      },
      { upsert: true, returnDocument: 'after', runValidators: true }
    );

    // Replace questions for this assessment cleanly so re-seeding is idempotent
    await Question.deleteMany({ assessmentId: assessment._id });

    const questionDocs = entry.questions.map((q) => ({
      ...q,
      assessmentId: assessment._id,
      skillId: skill._id,
    }));

    await Question.insertMany(questionDocs);
    console.log(
      `[Seed] ${skill.name}: "${assessment.title}" (${questionDocs.length} questions)`
    );
  }

  await mongoose.disconnect();
  console.log('[Seed] Completed successfully.');
}

seedDatabase().catch((err) => {
  console.error('[Seed] Error:', err);
  process.exit(1);
});
