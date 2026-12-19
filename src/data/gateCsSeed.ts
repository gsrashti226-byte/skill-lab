import type {
  ExamDataset,
  ExamPatternYear,
  Question,
  QuestionPaper,
  SyllabusSubject,
} from '../types/pyq';

const subjects: SyllabusSubject[] = [
  {
    id: 'algo',
    name: 'Algorithms & DS',
    shortName: 'ALGO',
    color: '#4F46E5',
    chapters: [
      {
        id: 'algo-ds',
        name: 'Data Structures',
        officialUnit: 'Section 4',
        topics: [
          { id: 'cs-trees', name: 'Trees, BST & Heaps', code: 'CS-01', description: 'Traversals, AVL rotations, binary heap operations, priority queues.', priority: 'Core' },
          { id: 'cs-hashing', name: 'Hashing & Arrays', code: 'CS-02', description: 'Open addressing, chaining, load factor, amortized analysis.', priority: 'Important' },
        ],
      },
      {
        id: 'algo-core',
        name: 'Algorithm Design',
        officialUnit: 'Section 5',
        topics: [
          { id: 'cs-asymp', name: 'Asymptotics & Recurrences', code: 'CS-03', description: 'Big-O/Theta/Omega, Master theorem, recursion tree bounds.', priority: 'Core' },
          { id: 'cs-graphs', name: 'Graph Algorithms & DP', code: 'CS-04', description: 'BFS/DFS, Dijkstra, MST (Kruskal/Prim), dynamic programming.', priority: 'Core' },
        ],
      },
    ],
  },
  {
    id: 'sys',
    name: 'Operating Systems & DBMS',
    shortName: 'SYS',
    color: '#0D9488',
    chapters: [
      {
        id: 'sys-os',
        name: 'Operating Systems',
        officialUnit: 'Section 7',
        topics: [
          { id: 'cs-sched', name: 'CPU Scheduling & Sync', code: 'CS-05', description: 'SJF, Round Robin, semaphores, deadlocks, Banker’s algorithm.', priority: 'Core' },
          { id: 'cs-mem', name: 'Virtual Memory & Paging', code: 'CS-06', description: 'Multi-level page tables, TLB hit ratio, LRU/FIFO page faults.', priority: 'Core' },
        ],
      },
      {
        id: 'sys-dbms',
        name: 'Database Management',
        officialUnit: 'Section 8',
        topics: [
          { id: 'cs-norm', name: 'Normalization & Keys', code: 'CS-07', description: 'Functional dependencies, candidate keys, 3NF/BCNF decomposition.', priority: 'Core' },
          { id: 'cs-sql', name: 'SQL & Transactions', code: 'CS-08', description: 'Relational algebra, joins, conflict serializability, indexing (B+ trees).', priority: 'Core' },
        ],
      },
    ],
  },
  {
    id: 'theory',
    name: 'Networks, TOC & Math',
    shortName: 'CORE',
    color: '#D97706',
    chapters: [
      {
        id: 'th-cn',
        name: 'Computer Networks',
        officialUnit: 'Section 9',
        topics: [
          { id: 'cs-ip', name: 'IPv4 Subnetting & Routing', code: 'CS-09', description: 'CIDR, subnet masks, distance vector & link state routing.', priority: 'Core' },
          { id: 'cs-tcp', name: 'TCP Flow & Congestion Control', code: 'CS-10', description: 'Sliding window, slow start, AIMD, Stop-and-Wait efficiency.', priority: 'Important' },
        ],
      },
      {
        id: 'th-toc',
        name: 'TOC & Discrete Math',
        officialUnit: 'Section 1 & 6',
        topics: [
          { id: 'cs-dfa', name: 'Automata & Regular Languages', code: 'CS-11', description: 'DFA minimization, NFA, CFLs, pumping lemma, decidability.', priority: 'Core' },
          { id: 'cs-dm', name: 'Graph Theory & Logic', code: 'CS-12', description: 'Propositional logic, chromatic number, Euler/planar graphs.', priority: 'Important' },
        ],
      },
    ],
  },
];

const patterns: ExamPatternYear[] = [
  {
    year: 2019, durationMinutes: 180, totalQuestions: 65, totalAttemptable: 65, totalMarks: 100, mode: 'CBT (Online)',
    changeSummary: 'MCQ + NAT format; 10 General Aptitude (15 marks) + 55 CS Core (85 marks).',
    sections: [
      { name: 'General Aptitude (MCQ)', questionType: 'MCQ', totalQuestions: 10, toAttempt: 10, marksPerQuestion: 1.5, negativeMarks: 0.5 },
      { name: 'CS Core (MCQ + NAT)', questionType: 'MCQ', totalQuestions: 55, toAttempt: 55, marksPerQuestion: 1.55, negativeMarks: 0.33 },
    ],
  },
  {
    year: 2021, durationMinutes: 180, totalQuestions: 65, totalAttemptable: 65, totalMarks: 100, mode: 'CBT (Online)',
    changeSummary: 'Introduced Multiple Select Questions (MSQ) with zero negative marking alongside MCQ & NAT.',
    sections: [
      { name: 'General Aptitude', questionType: 'MCQ', totalQuestions: 10, toAttempt: 10, marksPerQuestion: 1.5, negativeMarks: 0.5 },
      { name: 'CS Core (MCQ)', questionType: 'MCQ', totalQuestions: 30, toAttempt: 30, marksPerQuestion: 1.5, negativeMarks: 0.5 },
      { name: 'CS Core (MSQ)', questionType: 'MSQ', totalQuestions: 10, toAttempt: 10, marksPerQuestion: 2, negativeMarks: 0, notes: 'New format added in 2021' },
      { name: 'CS Core (NAT)', questionType: 'Numerical', totalQuestions: 15, toAttempt: 15, marksPerQuestion: 1.33, negativeMarks: 0 },
    ],
  },
  {
    year: 2023, durationMinutes: 180, totalQuestions: 65, totalAttemptable: 65, totalMarks: 100, mode: 'CBT (Online)',
    changeSummary: 'Higher share of conceptual MSQs in OS, DBMS, and Theory of Computation.',
    sections: [
      { name: 'General Aptitude', questionType: 'MCQ', totalQuestions: 10, toAttempt: 10, marksPerQuestion: 1.5, negativeMarks: 0.5 },
      { name: 'CS Core (MCQ)', questionType: 'MCQ', totalQuestions: 25, toAttempt: 25, marksPerQuestion: 1.5, negativeMarks: 0.5 },
      { name: 'CS Core (MSQ)', questionType: 'MSQ', totalQuestions: 14, toAttempt: 14, marksPerQuestion: 2, negativeMarks: 0 },
      { name: 'CS Core (NAT)', questionType: 'Numerical', totalQuestions: 16, toAttempt: 16, marksPerQuestion: 1.25, negativeMarks: 0 },
    ],
  },
  {
    year: 2025, durationMinutes: 180, totalQuestions: 65, totalAttemptable: 65, totalMarks: 100, mode: 'CBT (Online)',
    changeSummary: 'Increased emphasis on multi-step Systems (Paging/SQL) and Graph Algorithms NAT problems.',
    sections: [
      { name: 'General Aptitude', questionType: 'MCQ', totalQuestions: 10, toAttempt: 10, marksPerQuestion: 1.5, negativeMarks: 0.5 },
      { name: 'CS Core (MCQ)', questionType: 'MCQ', totalQuestions: 24, toAttempt: 24, marksPerQuestion: 1.5, negativeMarks: 0.5 },
      { name: 'CS Core (MSQ)', questionType: 'MSQ', totalQuestions: 15, toAttempt: 15, marksPerQuestion: 2, negativeMarks: 0 },
      { name: 'CS Core (NAT)', questionType: 'Numerical', totalQuestions: 16, toAttempt: 16, marksPerQuestion: 1.25, negativeMarks: 0 },
    ],
  },
  {
    year: 2026, durationMinutes: 180, totalQuestions: 65, totalAttemptable: 65, totalMarks: 100, mode: 'CBT (Online)',
    changeSummary: 'Stable 65-question, 100-mark structure with elevated MSQ rigor in Networks and TOC.',
    sections: [
      { name: 'General Aptitude', questionType: 'MCQ', totalQuestions: 10, toAttempt: 10, marksPerQuestion: 1.5, negativeMarks: 0.5 },
      { name: 'CS Core (MCQ)', questionType: 'MCQ', totalQuestions: 24, toAttempt: 24, marksPerQuestion: 1.5, negativeMarks: 0.5 },
      { name: 'CS Core (MSQ)', questionType: 'MSQ', totalQuestions: 15, toAttempt: 15, marksPerQuestion: 2, negativeMarks: 0 },
      { name: 'CS Core (NAT)', questionType: 'Numerical', totalQuestions: 16, toAttempt: 16, marksPerQuestion: 1.25, negativeMarks: 0 },
    ],
  },
];

const papers: QuestionPaper[] = [
  { id: 'gate-2019', year: 2019, session: 'Set 1 (IIT Madras)', date: '2019-02-02', shift: 'Forenoon', totalQuestions: 65, totalMarks: 100, durationMinutes: 180, overallDifficulty: 'Medium', notes: 'Clean theory-driven paper before MSQ introduction.', verified: true },
  { id: 'gate-2021', year: 2021, session: 'Set 1 (IIT Bombay)', date: '2021-02-13', shift: 'Forenoon', totalQuestions: 65, totalMarks: 100, durationMinutes: 180, overallDifficulty: 'Medium', notes: 'Debut of MSQ format tested deep conceptual clarity.', verified: true },
  { id: 'gate-2023', year: 2023, session: 'Set 1 (IIT Kanpur)', date: '2023-02-04', shift: 'Forenoon', totalQuestions: 65, totalMarks: 100, durationMinutes: 180, overallDifficulty: 'Hard', notes: 'Tricky MSQs in DBMS serializability and virtual memory.', verified: true },
  { id: 'gate-2025', year: 2025, session: 'Set 1 (IIT Roorkee)', date: '2025-02-01', shift: 'Forenoon', totalQuestions: 65, totalMarks: 100, durationMinutes: 180, overallDifficulty: 'Hard', notes: 'Strong Algorithms & OS numerical density.', verified: true },
  { id: 'gate-2026', year: 2026, session: 'Set 1 (IIT Guwahati)', date: '2026-02-07', shift: 'Forenoon', totalQuestions: 65, totalMarks: 100, durationMinutes: 180, overallDifficulty: 'Hard', notes: 'Heavy focus on Subnetting, BCNF, and Master theorem variants.', verified: true },
];

const questions: Question[] = [
  // 2019
  {
    id: 'gate-q-2019-1', paperId: 'gate-2019', year: 2019, questionNumber: 'CS-1',
    subjectId: 'algo', chapterId: 'algo-core', topicId: 'cs-asymp', section: 'CS Core (MCQ)', type: 'MCQ', difficulty: 'Easy', marks: 1, negativeMarks: 0.33,
    prompt: 'What is the time complexity of the recurrence T(n) = 2T(n/2) + n?',
    options: [{ label: 'A', text: 'Θ(n)' }, { label: 'B', text: 'Θ(n log n)' }, { label: 'C', text: 'Θ(n²)' }, { label: 'D', text: 'Θ(log n)' }],
    correctAnswer: 'B',
    solution: 'By Master Theorem Case 2: a = 2, b = 2, n^(log_b a) = n¹ = f(n), so T(n) = Θ(n log n).',
    keyConcept: 'Master Theorem Case 2', timeEstimateSeconds: 45, verifiedKey: true,
  },
  {
    id: 'gate-q-2019-2', paperId: 'gate-2019', year: 2019, questionNumber: 'CS-2',
    subjectId: 'sys', chapterId: 'sys-os', topicId: 'cs-mem', section: 'CS Core (NAT)', type: 'Numerical', difficulty: 'Medium', marks: 2, negativeMarks: 0,
    prompt: 'A paging system has TLB access time 10 ns, main memory access time 100 ns, and TLB hit ratio 0.9. What is the effective memory access time (in ns)?',
    correctAnswer: '120',
    solution: 'EMAT = h(t + m) + (1 − h)(t + 2m) = 0.9(110) + 0.1(210) = 99 + 21 = 120 ns.',
    keyConcept: 'TLB effective access time', timeEstimateSeconds: 70, verifiedKey: true,
  },
  {
    id: 'gate-q-2019-3', paperId: 'gate-2019', year: 2019, questionNumber: 'CS-3',
    subjectId: 'theory', chapterId: 'th-cn', topicId: 'cs-ip', section: 'CS Core (NAT)', type: 'Numerical', difficulty: 'Easy', marks: 1, negativeMarks: 0,
    prompt: 'How many usable host IP addresses are available in a /26 IPv4 subnet?',
    correctAnswer: '62',
    solution: 'Host bits = 32 − 26 = 6. Usable hosts = 2⁶ − 2 = 64 − 2 = 62.',
    keyConcept: 'CIDR subnet host count', timeEstimateSeconds: 40, verifiedKey: true,
  },
  {
    id: 'gate-q-2019-4', paperId: 'gate-2019', year: 2019, questionNumber: 'CS-4',
    subjectId: 'sys', chapterId: 'sys-dbms', topicId: 'cs-norm', section: 'CS Core (MCQ)', type: 'MCQ', difficulty: 'Medium', marks: 2, negativeMarks: 0.66,
    prompt: 'Every relation schema with exactly two attributes is guaranteed to be in:',
    options: [{ label: 'A', text: 'Only 1NF' }, { label: 'B', text: 'Only 2NF' }, { label: 'C', text: 'Only 3NF' }, { label: 'D', text: 'BCNF' }],
    correctAnswer: 'D',
    solution: 'In a binary relation R(A, B), any non-trivial FD has either A or B on the left, which must be a superkey. Thus every 2-attribute relation is always in BCNF.',
    keyConcept: 'BCNF theorem for binary relations', timeEstimateSeconds: 50, verifiedKey: true,
  },

  // 2021
  {
    id: 'gate-q-2021-1', paperId: 'gate-2021', year: 2021, questionNumber: 'CS-1',
    subjectId: 'algo', chapterId: 'algo-ds', topicId: 'cs-trees', section: 'CS Core (NAT)', type: 'Numerical', difficulty: 'Easy', marks: 1, negativeMarks: 0,
    prompt: 'What is the maximum number of nodes in a binary tree of height 3 (root at height 0)?',
    correctAnswer: '15',
    solution: 'Max nodes = 2^(h+1) − 1 = 2⁴ − 1 = 15.',
    keyConcept: 'Perfect binary tree size', timeEstimateSeconds: 30, verifiedKey: true,
  },
  {
    id: 'gate-q-2021-2', paperId: 'gate-2021', year: 2021, questionNumber: 'CS-2',
    subjectId: 'sys', chapterId: 'sys-os', topicId: 'cs-sched', section: 'CS Core (MSQ)', type: 'MSQ', difficulty: 'Medium', marks: 2, negativeMarks: 0,
    prompt: 'Which of the following are necessary conditions for deadlock (Coffman conditions)?',
    options: [{ label: 'A', text: 'Mutual Exclusion' }, { label: 'B', text: 'Hold and Wait' }, { label: 'C', text: 'Preemption' }, { label: 'D', text: 'Circular Wait' }],
    correctAnswer: 'A, B, D',
    solution: 'The four Coffman conditions are Mutual Exclusion, Hold and Wait, No Preemption (not Preemption), and Circular Wait.',
    keyConcept: 'Coffman deadlock conditions', timeEstimateSeconds: 50, verifiedKey: true,
  },
  {
    id: 'gate-q-2021-3', paperId: 'gate-2021', year: 2021, questionNumber: 'CS-3',
    subjectId: 'theory', chapterId: 'th-toc', topicId: 'cs-dfa', section: 'CS Core (MCQ)', type: 'MCQ', difficulty: 'Medium', marks: 2, negativeMarks: 0.66,
    prompt: 'Minimum number of states in a DFA accepting all binary strings ending with "01" is:',
    options: [{ label: 'A', text: '2' }, { label: 'B', text: '3' }, { label: 'C', text: '4' }, { label: 'D', text: '5' }],
    correctAnswer: 'B',
    solution: 'States track longest matched suffix: ε (start), "0", and "01" (accepting). Hence 3 states are minimal.',
    keyConcept: 'Minimal DFA construction', timeEstimateSeconds: 55, verifiedKey: true,
  },
  {
    id: 'gate-q-2021-4', paperId: 'gate-2021', year: 2021, questionNumber: 'CS-4',
    subjectId: 'algo', chapterId: 'algo-core', topicId: 'cs-graphs', section: 'CS Core (MCQ)', type: 'MCQ', difficulty: 'Medium', marks: 2, negativeMarks: 0.66,
    prompt: 'How many edges are present in any minimum spanning tree of a connected graph with 12 vertices?',
    options: [{ label: 'A', text: '10' }, { label: 'B', text: '11' }, { label: 'C', text: '12' }, { label: 'D', text: '22' }],
    correctAnswer: 'B',
    solution: 'A spanning tree over V vertices always contains exactly V − 1 = 11 edges.',
    keyConcept: 'MST edge property', timeEstimateSeconds: 25, verifiedKey: true,
  },

  // 2023
  {
    id: 'gate-q-2023-1', paperId: 'gate-2023', year: 2023, questionNumber: 'CS-1',
    subjectId: 'sys', chapterId: 'sys-dbms', topicId: 'cs-sql', section: 'CS Core (MSQ)', type: 'MSQ', difficulty: 'Hard', marks: 2, negativeMarks: 0,
    prompt: 'Which of the following statements about B+ trees are TRUE?',
    options: [{ label: 'A', text: 'All data pointers reside in leaf nodes' }, { label: 'B', text: 'Leaf nodes are linked sequentially' }, { label: 'C', text: 'Height is always larger than binary search tree' }, { label: 'D', text: 'Efficient for range queries' }],
    correctAnswer: 'A, B, D',
    solution: 'B+ trees keep all record pointers at leaf level linked as a sorted list, making range scans fast and keeping height logarithmic with high fanout.',
    keyConcept: 'B+ tree indexing', timeEstimateSeconds: 65, verifiedKey: true,
  },
  {
    id: 'gate-q-2023-2', paperId: 'gate-2023', year: 2023, questionNumber: 'CS-2',
    subjectId: 'sys', chapterId: 'sys-os', topicId: 'cs-mem', section: 'CS Core (NAT)', type: 'Numerical', difficulty: 'Hard', marks: 2, negativeMarks: 0,
    prompt: 'A 32-bit virtual address space uses 4 KB pages. How many bits are used for the virtual page number (VPN)?',
    correctAnswer: '20',
    solution: '4 KB = 2¹² bytes ⇒ 12 offset bits. VPN bits = 32 − 12 = 20 bits.',
    keyConcept: 'Virtual address translation', timeEstimateSeconds: 45, verifiedKey: true,
  },
  {
    id: 'gate-q-2023-3', paperId: 'gate-2023', year: 2023, questionNumber: 'CS-3',
    subjectId: 'algo', chapterId: 'algo-ds', topicId: 'cs-hashing', section: 'CS Core (MCQ)', type: 'MCQ', difficulty: 'Medium', marks: 1, negativeMarks: 0.33,
    prompt: 'With uniform hashing and chaining at load factor α, the expected unsuccessful search time is:',
    options: [{ label: 'A', text: 'O(1)' }, { label: 'B', text: 'Θ(1 + α)' }, { label: 'C', text: 'Θ(log α)' }, { label: 'D', text: 'Θ(α²)' }],
    correctAnswer: 'B',
    solution: 'Under simple uniform hashing, each chain averages α elements, so an unsuccessful search costs Θ(1 + α).',
    keyConcept: 'Hash chaining load factor', timeEstimateSeconds: 40, verifiedKey: true,
  },
  {
    id: 'gate-q-2023-4', paperId: 'gate-2023', year: 2023, questionNumber: 'CS-4',
    subjectId: 'theory', chapterId: 'th-toc', topicId: 'cs-dm', section: 'CS Core (NAT)', type: 'Numerical', difficulty: 'Medium', marks: 2, negativeMarks: 0,
    prompt: 'In a connected planar graph with V = 6 vertices and E = 9 edges, how many faces (regions) exist including the outer face?',
    correctAnswer: '5',
    solution: 'By Euler’s formula: V − E + F = 2 ⇒ 6 − 9 + F = 2 ⇒ F = 5.',
    keyConcept: 'Euler’s planar graph formula', timeEstimateSeconds: 40, verifiedKey: true,
  },

  // 2025
  {
    id: 'gate-q-2025-1', paperId: 'gate-2025', year: 2025, questionNumber: 'CS-1',
    subjectId: 'algo', chapterId: 'algo-core', topicId: 'cs-graphs', section: 'CS Core (NAT)', type: 'Numerical', difficulty: 'Hard', marks: 2, negativeMarks: 0,
    prompt: 'What is the time complexity exponent k in O(V^k) for standard Floyd-Warshall all-pairs shortest path algorithm?',
    correctAnswer: '3',
    solution: 'Floyd-Warshall uses three nested loops over V vertices, running in Θ(V³) time.',
    keyConcept: 'Floyd-Warshall complexity', timeEstimateSeconds: 30, verifiedKey: true,
  },
  {
    id: 'gate-q-2025-2', paperId: 'gate-2025', year: 2025, questionNumber: 'CS-2',
    subjectId: 'theory', chapterId: 'th-cn', topicId: 'cs-tcp', section: 'CS Core (MCQ)', type: 'MCQ', difficulty: 'Hard', marks: 2, negativeMarks: 0.66,
    prompt: 'In TCP congestion control, when a timeout occurs, what is ssthresh set to?',
    options: [{ label: 'A', text: '1 MSS' }, { label: 'B', text: 'cwnd / 2' }, { label: 'C', text: 'cwnd × 2' }, { label: 'D', text: 'Unchanged' }],
    correctAnswer: 'B',
    solution: 'On a timeout, ssthresh is halved to cwnd/2, while cwnd itself resets to 1 MSS and slow start resumes.',
    keyConcept: 'TCP slow start & ssthresh', timeEstimateSeconds: 50, verifiedKey: true,
  },
  {
    id: 'gate-q-2025-3', paperId: 'gate-2025', year: 2025, questionNumber: 'CS-3',
    subjectId: 'sys', chapterId: 'sys-os', topicId: 'cs-sched', section: 'CS Core (MCQ)', type: 'MCQ', difficulty: 'Hard', marks: 2, negativeMarks: 0.66,
    prompt: 'Which CPU scheduling algorithm minimizes average waiting time for a given set of ready processes?',
    options: [{ label: 'A', text: 'FCFS' }, { label: 'B', text: 'Round Robin' }, { label: 'C', text: 'Shortest Job First (SJF)' }, { label: 'D', text: 'Priority (non-preemptive)' }],
    correctAnswer: 'C',
    solution: 'Shortest Job First (and its preemptive variant SRTF) is provably optimal for minimizing average waiting time.',
    keyConcept: 'Optimal CPU scheduling', timeEstimateSeconds: 35, verifiedKey: true,
  },
  {
    id: 'gate-q-2025-4', paperId: 'gate-2025', year: 2025, questionNumber: 'CS-4',
    subjectId: 'sys', chapterId: 'sys-dbms', topicId: 'cs-sql', section: 'CS Core (MSQ)', type: 'MSQ', difficulty: 'Hard', marks: 2, negativeMarks: 0,
    prompt: 'Which statements about conflict serializability are correct?',
    options: [{ label: 'A', text: 'Precedence graph must be acyclic' }, { label: 'B', text: 'Every conflict serializable schedule is view serializable' }, { label: 'C', text: 'Every view serializable schedule is conflict serializable' }, { label: 'D', text: 'Blind writes can make view ≠ conflict' }],
    correctAnswer: 'A, B, D',
    solution: 'Conflict serializability implies view serializability, is checked via an acyclic precedence graph, and diverges from view serializability in schedules with blind writes.',
    keyConcept: 'Serializability hierarchy', timeEstimateSeconds: 65, verifiedKey: true,
  },

  // 2026
  {
    id: 'gate-q-2026-1', paperId: 'gate-2026', year: 2026, questionNumber: 'CS-1',
    subjectId: 'algo', chapterId: 'algo-ds', topicId: 'cs-trees', section: 'CS Core (NAT)', type: 'Numerical', difficulty: 'Medium', marks: 2, negativeMarks: 0,
    prompt: 'Building a binary heap from an unsorted array of n elements using bottom-up heapify takes O(n^k) time. Enter the integer value of k.',
    correctAnswer: '1',
    solution: 'Bottom-up Floyd heap construction runs in tight linear time Θ(n), so k = 1.',
    keyConcept: 'Build-heap complexity', timeEstimateSeconds: 35, verifiedKey: true,
  },
  {
    id: 'gate-q-2026-2', paperId: 'gate-2026', year: 2026, questionNumber: 'CS-2',
    subjectId: 'theory', chapterId: 'th-cn', topicId: 'cs-ip', section: 'CS Core (NAT)', type: 'Numerical', difficulty: 'Hard', marks: 2, negativeMarks: 0,
    prompt: 'A /24 IPv4 network is split into 4 equal subnets. How many host bits remain in each subnet?',
    correctAnswer: '6',
    solution: 'Borrowing 2 bits creates 2² = 4 subnets, changing prefix to /26 and leaving 32 − 26 = 6 host bits.',
    keyConcept: 'Subnetting bit borrowing', timeEstimateSeconds: 45, verifiedKey: true,
  },
  {
    id: 'gate-q-2026-3', paperId: 'gate-2026', year: 2026, questionNumber: 'CS-3',
    subjectId: 'sys', chapterId: 'sys-dbms', topicId: 'cs-norm', section: 'CS Core (MSQ)', type: 'MSQ', difficulty: 'Hard', marks: 2, negativeMarks: 0,
    prompt: 'Which normal forms always guarantee both lossless-join AND dependency-preserving decomposition?',
    options: [{ label: 'A', text: '1NF' }, { label: 'B', text: '2NF' }, { label: 'C', text: '3NF' }, { label: 'D', text: 'BCNF' }],
    correctAnswer: 'A, B, C',
    solution: '3NF (and weaker 1NF/2NF) always admits a lossless-join and dependency-preserving decomposition. BCNF guarantees lossless-join but not always dependency preservation.',
    keyConcept: '3NF vs BCNF guarantees', timeEstimateSeconds: 60, verifiedKey: true,
  },
  {
    id: 'gate-q-2026-4', paperId: 'gate-2026', year: 2026, questionNumber: 'CS-4',
    subjectId: 'theory', chapterId: 'th-toc', topicId: 'cs-dfa', section: 'CS Core (MSQ)', type: 'MSQ', difficulty: 'Hard', marks: 2, negativeMarks: 0,
    prompt: 'Which of the following closure properties hold for Regular Languages?',
    options: [{ label: 'A', text: 'Union' }, { label: 'B', text: 'Complement' }, { label: 'C', text: 'Intersection' }, { label: 'D', text: 'Subset closure' }],
    correctAnswer: 'A, B, C',
    solution: 'Regular languages are closed under union, intersection, complement, concatenation, and Kleene star, but NOT arbitrary subset closure.',
    keyConcept: 'Closure properties of regular languages', timeEstimateSeconds: 45, verifiedKey: true,
  },
];

export const GATE_CS_DATASET: ExamDataset = {
  id: 'gate-cs',
  name: 'GATE CS',
  fullName: 'Graduate Aptitude Test in Engineering — Computer Science & IT',
  conductingBody: 'IISc / IITs (Rotating)',
  category: 'Postgraduate Engineering',
  description:
    'Five-year snapshot (2019–2026) tracking the introduction of MSQ questions, OS/DBMS/Algo core weightage, and verified NAT/MSQ answer keys.',
  officialSyllabusYear: '2026 Official',
  lastUpdated: '2026-12-19',
  subjects,
  patterns,
  papers,
  questions,
};
