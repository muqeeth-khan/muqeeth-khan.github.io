import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  type AiSolveResponse,
  type GeneratedQuizQuestion,
  generateAiQuiz,
  recordQuizStatsOnServer,
  solveWithAi,
} from '../api/libraryClient';
import { getBookPublicationBrief } from '../data/bookPublicationData';
import { ALL_BOOKS, type Book, RACKS, SECTIONS } from '../data/libraryCatalog';
import {
  buildExtendedBookQuiz,
  buildExtendedRackQuiz,
  buildExtendedSectionQuiz,
  getQuestionCanonicalKey,
  type QuizDifficulty,
} from '../data/quizBank';
import type { QuizStats } from '../utils/storage';
import { ConceptAnimationStudio } from './ConceptAnimationStudio';

const SEEN_STEMS_STORAGE_KEY = 'genz_library_seen_quiz_stems_v1';

function loadSeenStems(): Set<string> {
  try {
    const raw = window.localStorage.getItem(SEEN_STEMS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((s): s is string => typeof s === 'string' && s.length > 0));
    }
  } catch {
    // ignore storage access issues
  }
  return new Set();
}

function saveSeenStems(stems: Set<string>): void {
  try {
    const trimmed = Array.from(stems).slice(-500);
    window.localStorage.setItem(SEEN_STEMS_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore storage access issues
  }
}

interface QuizAndAiDeskProps {
  activeReadingBook: Book;
  initialBookId?: string | null;
  initialDifficulty?: QuizDifficulty;
  launchSequence?: number;
  quizStats: QuizStats;
  onUpdateQuizStats: (nextStats: QuizStats) => void;
  onOpenReader: (bookId: string, page?: number) => void;
}

type DeskTab = 'quiz' | 'concepts' | 'solver';
type QuizScope = 'book' | 'section' | 'rack' | 'topic';

interface QuizSessionContext {
  scope: QuizScope;
  bookId?: string;
  sectionId?: string;
  rackId?: string;
  topic?: string;
}

interface ActiveQuizSession {
  title: string;
  subtitle: string;
  difficulty: QuizDifficulty;
  sourceType: 'extended' | 'ai';
  questions: GeneratedQuizQuestion[];
  context?: QuizSessionContext;
  modelLabel?: string;
}

interface SolverHistoryEntry {
  id: string;
  question: string;
  mode: 'fast' | 'deep';
  result: AiSolveResponse;
}

const SAMPLE_PROMPTS: Array<{ label: string; prompt: string; mode: 'fast' | 'deep' }> = [
  {
    label: 'Calculus Derivative',
    prompt: 'Find the derivative of f(x) = x² · sin(3x) and evaluate f′(0).',
    mode: 'fast',
  },
  {
    label: 'Physics Kinematics',
    prompt: 'A ball is thrown straight up at 24 m/s (g = 9.8 m/s²). Find max height and total flight time.',
    mode: 'deep',
  },
  {
    label: 'Algorithms Big-O',
    prompt: 'Why is Dijkstra’s algorithm O((V + E) log V) with a binary heap, and when does it fail?',
    mode: 'fast',
  },
  {
    label: 'Story & Literature',
    prompt: 'Compare Naruto Uzumaki and Sasuke Uchiha’s character arcs during the Chunin Exams and Valley of the End.',
    mode: 'fast',
  },
];

const DIFFICULTY_OPTIONS: Array<{
  value: QuizDifficulty;
  label: string;
  desc: string;
}> = [
  { value: 'easy', label: 'Easy', desc: 'Core facts, authors & basics' },
  { value: 'medium', label: 'Medium', desc: 'Chapters, concepts & practice' },
  { value: 'hard', label: 'Hard', desc: 'Chronology, proofs & synthesis' },
];

function formatElapsed(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const QuizAndAiDesk: React.FC<QuizAndAiDeskProps> = ({
  activeReadingBook,
  initialBookId,
  initialDifficulty,
  launchSequence = 0,
  quizStats,
  onUpdateQuizStats,
  onOpenReader,
}) => {
  const [activeTab, setActiveTab] = useState<DeskTab>('quiz');

  // --- Extended Quiz Builder State ---
  const [quizScope, setQuizScope] = useState<QuizScope>('book');
  const [selectedSectionId, setSelectedSectionId] = useState<string>(SECTIONS[0]?.id || 'foundations');
  const [selectedRackId, setSelectedRackId] = useState<string>(activeReadingBook.rackId || RACKS[0]?.id || 'maths');
  const [selectedBookId, setSelectedBookId] = useState<string>(initialBookId || activeReadingBook.id);
  const [aiTopic, setAiTopic] = useState('');
  const [quizDifficulty, setQuizDifficulty] = useState<QuizDifficulty>(initialDifficulty || 'medium');
  const [quizCount, setQuizCount] = useState<number>(10);
  const [quizGenerating, setQuizGenerating] = useState(false);
  const [extendingQuiz, setExtendingQuiz] = useState(false);
  const [quizGenError, setQuizGenError] = useState<string | null>(null);
  const [variantCounter, setVariantCounter] = useState<number>(0);
  const [seenCount, setSeenCount] = useState<number>(() => loadSeenStems().size);

  // --- Section & Book Explorer Browser Filter State ---
  const [explorerSectionId, setExplorerSectionId] = useState<string>(SECTIONS[0]?.id || 'foundations');
  const [explorerRackId, setExplorerRackId] = useState<string>('all');
  const [explorerSearch, setExplorerSearch] = useState<string>('');

  // --- Active Quiz Runner State ---
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuizSession | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [revealedHints, setRevealedHints] = useState<Record<number, boolean>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Per-question inline AI explanation state inside Quiz Runner
  const [questionAiExplain, setQuestionAiExplain] = useState<
    Record<number, { loading: boolean; result?: AiSolveResponse; error?: string }>
  >({});

  // --- Standalone AI Problem Solver State ---
  const [solverMode, setSolverMode] = useState<'fast' | 'deep'>('fast');
  const [solverBookId, setSolverBookId] = useState<string>(initialBookId || activeReadingBook.id);
  const [solverInput, setSolverInput] = useState('');
  const [solverLoading, setSolverLoading] = useState(false);
  const [solverError, setSolverError] = useState<string | null>(null);
  const [solverResult, setSolverResult] = useState<AiSolveResponse | null>(null);
  const [solverHistory, setSolverHistory] = useState<SolverHistoryEntry[]>([]);

  const statsRecordedRef = useRef(false);
  const lastLaunchSeqRef = useRef(0);
  const seenStemsRef = useRef<Set<string>>(loadSeenStems());

  const recordServedQuestions = (questions: GeneratedQuizQuestion[]) => {
    const next = new Set(seenStemsRef.current);
    questions.forEach((q) => {
      const k = getQuestionCanonicalKey(q);
      if (k) next.add(k);
    });
    seenStemsRef.current = next;
    saveSeenStems(next);
    setSeenCount(next.size);
  };

  const handleClearSeenHistory = () => {
    seenStemsRef.current = new Set();
    saveSeenStems(seenStemsRef.current);
    setSeenCount(0);
    setVariantCounter((v) => v + 1);
  };

  const startQuizSession = (session: ActiveQuizSession) => {
    recordServedQuestions(session.questions);
    setVariantCounter((v) => v + 1);
    setActiveQuiz(session);
    setCurrentIdx(0);
    setAnswers({});
    setRevealedHints({});
    setQuestionAiExplain({});
    setQuizSubmitted(false);
    setElapsedSec(0);
    statsRecordedRef.current = false;
  };

  // Sync context book / direct Easy-Medium-Hard launch from Reader or Book Inspector
  useEffect(() => {
    if (!initialBookId) return;
    const book = ALL_BOOKS.find((b) => b.id === initialBookId);
    if (!book) return;

    setActiveTab('quiz');
    setQuizScope('book');
    setSelectedBookId(book.id);
    setSelectedRackId(book.rackId);
    setSolverBookId(book.id);

    const parentSec = SECTIONS.find((s) => s.rackIds.includes(book.rackId));
    if (parentSec) {
      setSelectedSectionId(parentSec.id);
      setExplorerSectionId(parentSec.id);
    }

    if (initialDifficulty) {
      setQuizDifficulty(initialDifficulty);
    }

    if (launchSequence > 0 && launchSequence !== lastLaunchSeqRef.current) {
      lastLaunchSeqRef.current = launchSequence;
      const diff = initialDifficulty || quizDifficulty;
      const built = buildExtendedBookQuiz(book, diff, quizCount, {
        excludeStems: seenStemsRef.current,
        variantSeed: variantCounter,
      });
      setQuizGenError(null);
      startQuizSession({
        title: built.title,
        subtitle: built.subtitle,
        difficulty: built.difficulty,
        sourceType: 'extended',
        questions: built.questions,
        context: { scope: 'book', bookId: book.id },
      });
    }
  }, [initialBookId, initialDifficulty, launchSequence, quizCount, quizDifficulty, variantCounter]);

  // Quiz timer tick while quiz is active and unsubmitted
  useEffect(() => {
    if (!activeQuiz || quizSubmitted) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeQuiz, quizSubmitted]);

  const overallAccuracyPct = useMemo(() => {
    if (!quizStats.totalAnswered) return 0;
    return Math.round((quizStats.totalCorrect / quizStats.totalAnswered) * 100);
  }, [quizStats]);

  const explorerSection = useMemo(
    () => SECTIONS.find((s) => s.id === explorerSectionId) || SECTIONS[0],
    [explorerSectionId]
  );

  const explorerRacks = useMemo(
    () =>
      explorerSection.rackIds
        .map((rid) => RACKS.find((r) => r.id === rid))
        .filter((r): r is NonNullable<typeof r> => Boolean(r)),
    [explorerSection]
  );

  const explorerBooks = useMemo(() => {
    const allowedRackIds = new Set(
      explorerRackId !== 'all' && explorerSection.rackIds.includes(explorerRackId)
        ? [explorerRackId]
        : explorerSection.rackIds
    );
    const q = explorerSearch.trim().toLowerCase();
    return ALL_BOOKS.filter((b) => {
      if (q) {
        return (
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.rackName.toLowerCase().includes(q)
        );
      }
      return allowedRackIds.has(b.rackId);
    });
  }, [explorerSection, explorerRackId, explorerSearch]);

  const handleLaunchBuiltBookQuiz = (
    book: Book,
    difficulty: QuizDifficulty = quizDifficulty,
    count: number = quizCount
  ) => {
    setQuizGenError(null);
    const built = buildExtendedBookQuiz(book, difficulty, count, {
      excludeStems: seenStemsRef.current,
      variantSeed: variantCounter,
    });
    startQuizSession({
      title: built.title,
      subtitle: built.subtitle,
      difficulty: built.difficulty,
      sourceType: 'extended',
      questions: built.questions,
      context: { scope: 'book', bookId: book.id },
    });
  };

  const handleLaunchBuiltSectionQuiz = (
    sectionId: string,
    difficulty: QuizDifficulty = quizDifficulty,
    count: number = Math.max(10, quizCount)
  ) => {
    setQuizGenError(null);
    const built = buildExtendedSectionQuiz(sectionId, difficulty, count, {
      excludeStems: seenStemsRef.current,
      variantSeed: variantCounter,
    });
    startQuizSession({
      title: built.title,
      subtitle: built.subtitle,
      difficulty: built.difficulty,
      sourceType: 'extended',
      questions: built.questions,
      context: { scope: 'section', sectionId },
    });
  };

  const handleLaunchBuiltRackQuiz = (
    rackId: string,
    difficulty: QuizDifficulty = quizDifficulty,
    count: number = quizCount
  ) => {
    setQuizGenError(null);
    const built = buildExtendedRackQuiz(rackId, difficulty, count, {
      excludeStems: seenStemsRef.current,
      variantSeed: variantCounter,
    });
    startQuizSession({
      title: built.title,
      subtitle: built.subtitle,
      difficulty: built.difficulty,
      sourceType: 'extended',
      questions: built.questions,
      context: { scope: 'rack', rackId },
    });
  };

  const handleLaunchCurrentScopeBuilt = () => {
    if (quizScope === 'book') {
      const targetBook = ALL_BOOKS.find((b) => b.id === selectedBookId) || activeReadingBook;
      handleLaunchBuiltBookQuiz(targetBook, quizDifficulty, quizCount);
      return;
    }
    if (quizScope === 'section') {
      handleLaunchBuiltSectionQuiz(selectedSectionId, quizDifficulty, quizCount);
      return;
    }
    if (quizScope === 'rack') {
      handleLaunchBuiltRackQuiz(selectedRackId, quizDifficulty, quizCount);
      return;
    }
    void handleGenerateAiQuiz();
  };

  const handleGenerateAiQuiz = async (overrideTopic?: string) => {
    setQuizGenError(null);
    const topicText = (overrideTopic ?? aiTopic).trim();
    const avoidQuestions = Array.from(seenStemsRef.current).slice(-60);
    const payload =
      overrideTopic !== undefined
        ? {
            topic: topicText,
            difficulty: quizDifficulty,
            count: quizCount,
            avoidQuestions,
            variantHint: variantCounter,
          }
        : quizScope === 'book'
          ? {
              bookId: selectedBookId,
              topic: topicText || undefined,
              difficulty: quizDifficulty,
              count: quizCount,
              avoidQuestions,
              variantHint: variantCounter,
            }
          : quizScope === 'section'
            ? {
                sectionId: selectedSectionId,
                topic: topicText || undefined,
                difficulty: quizDifficulty,
                count: quizCount,
                avoidQuestions,
                variantHint: variantCounter,
              }
            : quizScope === 'rack'
              ? {
                  rackId: selectedRackId,
                  topic: topicText || undefined,
                  difficulty: quizDifficulty,
                  count: quizCount,
                  avoidQuestions,
                  variantHint: variantCounter,
                }
              : {
                  topic: topicText,
                  difficulty: quizDifficulty,
                  count: quizCount,
                  avoidQuestions,
                  variantHint: variantCounter,
                };

    if (quizScope === 'topic' && !overrideTopic && !topicText) {
      setQuizGenError(
        'Enter a custom topic (for example: Organic Chemistry, Dynamic Programming, or Naruto Chunin Arc).'
      );
      return;
    }

    setQuizGenerating(true);
    const res = await generateAiQuiz(payload);
    setQuizGenerating(false);

    if (!res.ok) {
      setQuizGenError(res.error);
      return;
    }

    // Double-enforce zero intra-batch or session repeats
    const localSeen = new Set<string>(seenStemsRef.current);
    const uniqueAiQuestions = res.data.questions.filter((q) => {
      const k = getQuestionCanonicalKey(q);
      if (!k || localSeen.has(k)) return false;
      localSeen.add(k);
      return true;
    });
    const finalQuestions = uniqueAiQuestions.length > 0 ? uniqueAiQuestions : res.data.questions;

    const subtitle =
      overrideTopic !== undefined
        ? `AI Extended Quiz · ${res.data.latencyMs} ms`
        : quizScope === 'book'
          ? `AI Book Quiz · ${ALL_BOOKS.find((b) => b.id === selectedBookId)?.title || ''} · ${res.data.latencyMs} ms`
          : quizScope === 'section'
            ? `AI Section Quiz · ${SECTIONS.find((s) => s.id === selectedSectionId)?.name || ''} · ${res.data.latencyMs} ms`
            : quizScope === 'rack'
              ? `AI Rack Quiz · ${RACKS.find((r) => r.id === selectedRackId)?.name || ''} · ${res.data.latencyMs} ms`
              : `Custom AI Quiz · ${res.data.latencyMs} ms`;

    startQuizSession({
      title: res.data.title,
      subtitle,
      difficulty: res.data.difficulty,
      sourceType: 'ai',
      questions: finalQuestions,
      modelLabel: res.data.model,
      context:
        overrideTopic !== undefined
          ? { scope: 'topic', topic: topicText }
          : {
              scope: quizScope,
              bookId: quizScope === 'book' ? selectedBookId : undefined,
              sectionId: quizScope === 'section' ? selectedSectionId : undefined,
              rackId: quizScope === 'rack' ? selectedRackId : undefined,
              topic: topicText || undefined,
            },
    });
  };

  const handleExtendActiveQuizWithAi = async () => {
    if (!activeQuiz || extendingQuiz) return;
    setQuizGenError(null);
    setExtendingQuiz(true);

    const avoidQuestions = Array.from(
      new Set([
        ...seenStemsRef.current,
        ...activeQuiz.questions.map((q) => getQuestionCanonicalKey(q)),
      ])
    ).slice(-60);

    const ctx = activeQuiz.context;
    const payload =
      ctx?.scope === 'book' && ctx.bookId
        ? {
            bookId: ctx.bookId,
            topic: `Extended deeper concepts beyond existing questions: ${activeQuiz.title}`,
            difficulty: activeQuiz.difficulty,
            count: 5,
            avoidQuestions,
            variantHint: variantCounter + 1,
          }
        : ctx?.scope === 'section' && ctx.sectionId
          ? {
              sectionId: ctx.sectionId,
              topic: `Additional unique questions across this section`,
              difficulty: activeQuiz.difficulty,
              count: 5,
              avoidQuestions,
              variantHint: variantCounter + 1,
            }
          : ctx?.scope === 'rack' && ctx.rackId
            ? {
                rackId: ctx.rackId,
                difficulty: activeQuiz.difficulty,
                count: 5,
                avoidQuestions,
                variantHint: variantCounter + 1,
              }
            : {
                topic: ctx?.topic || activeQuiz.title,
                difficulty: activeQuiz.difficulty,
                count: 5,
                avoidQuestions,
                variantHint: variantCounter + 1,
              };

    const res = await generateAiQuiz(payload);
    setExtendingQuiz(false);

    if (!res.ok) {
      setQuizGenError(res.error);
      return;
    }

    const existingStems = new Set(
      activeQuiz.questions.map((q) => getQuestionCanonicalKey(q))
    );
    const fresh = res.data.questions.filter((q) => {
      const k = getQuestionCanonicalKey(q);
      if (!k || existingStems.has(k) || seenStemsRef.current.has(k)) return false;
      existingStems.add(k);
      return true;
    });

    if (fresh.length === 0) {
      setQuizGenError('No additional distinct unseen AI questions returned. Try again.');
      return;
    }

    recordServedQuestions(fresh);
    const nextQuestions = [...activeQuiz.questions, ...fresh];
    setActiveQuiz({
      ...activeQuiz,
      questions: nextQuestions,
      subtitle: `${activeQuiz.subtitle} · +${fresh.length} AI Extended`,
    });
    if (quizSubmitted) {
      setQuizSubmitted(false);
      setCurrentIdx(activeQuiz.questions.length);
    }
  };

  const handleSwitchSessionDifficulty = (nextDiff: QuizDifficulty) => {
    if (!activeQuiz?.context) return;
    const ctx = activeQuiz.context;
    const targetCount = Math.max(8, activeQuiz.questions.length);
    if (ctx.scope === 'book' && ctx.bookId) {
      const book = ALL_BOOKS.find((b) => b.id === ctx.bookId);
      if (book) handleLaunchBuiltBookQuiz(book, nextDiff, targetCount);
      return;
    }
    if (ctx.scope === 'section' && ctx.sectionId) {
      handleLaunchBuiltSectionQuiz(ctx.sectionId, nextDiff, targetCount);
      return;
    }
    if (ctx.scope === 'rack' && ctx.rackId) {
      handleLaunchBuiltRackQuiz(ctx.rackId, nextDiff, targetCount);
    }
  };

  const handleSelectOption = (questionIndex: number, optionIndex: number) => {
    if (quizSubmitted || typeof answers[questionIndex] === 'number') return;
    setAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }));
  };

  const handleSubmitQuiz = () => {
    if (!activeQuiz || quizSubmitted) return;
    setQuizSubmitted(true);

    const totalCount = activeQuiz.questions.length;
    const correctCount = activeQuiz.questions.reduce(
      (sum, q, idx) => (answers[idx] === q.correctIndex ? sum + 1 : sum),
      0
    );

    if (!statsRecordedRef.current && totalCount > 0) {
      statsRecordedRef.current = true;
      const accuracy = Math.round((correctCount / totalCount) * 100);
      const localNext: QuizStats = {
        completed: quizStats.completed + 1,
        totalCorrect: quizStats.totalCorrect + correctCount,
        totalAnswered: quizStats.totalAnswered + totalCount,
        bestAccuracy: Math.max(quizStats.bestAccuracy, accuracy),
        streak: accuracy >= 60 ? quizStats.streak + 1 : 0,
      };
      onUpdateQuizStats(localNext);
      void recordQuizStatsOnServer(correctCount, totalCount).then((serverRes) => {
        if (serverRes?.quizStats) {
          onUpdateQuizStats(serverRes.quizStats);
        }
      });
    }
  };

  const handleAskAiAboutQuizQuestion = async (qIndex: number, q: GeneratedQuizQuestion) => {
    setQuestionAiExplain((prev) => ({
      ...prev,
      [qIndex]: { loading: true },
    }));

    const optionsPrompt = q.options
      .map((opt, i) => `${String.fromCharCode(65 + i)}) ${opt}`)
      .join('\n');
    const fullQuestion = `Solve and clearly explain why the correct option is right for this multiple-choice question:\n${q.question}\nOptions:\n${optionsPrompt}\nCorrect option: ${String.fromCharCode(65 + q.correctIndex)}`;

    const res = await solveWithAi({
      question: fullQuestion,
      mode: 'fast',
      bookId: activeQuiz?.context?.bookId || (quizScope === 'book' ? selectedBookId : undefined),
    });

    if (!res.ok) {
      setQuestionAiExplain((prev) => ({
        ...prev,
        [qIndex]: { loading: false, error: res.error },
      }));
      return;
    }

    setQuestionAiExplain((prev) => ({
      ...prev,
      [qIndex]: { loading: false, result: res.data },
    }));
  };

  const handleRunSolver = async (overridePrompt?: string, overrideMode?: 'fast' | 'deep') => {
    const query = (overridePrompt ?? solverInput).trim();
    const chosenMode = overrideMode ?? solverMode;
    if (!query) {
      setSolverError('Enter a math problem, coding question, or study prompt to solve.');
      return;
    }

    if (overridePrompt) setSolverInput(overridePrompt);
    if (overrideMode) setSolverMode(overrideMode);
    setSolverError(null);
    setSolverLoading(true);

    const res = await solveWithAi({
      question: query,
      mode: chosenMode,
      bookId: solverBookId !== 'none' ? solverBookId : undefined,
    });

    setSolverLoading(false);
    if (!res.ok) {
      setSolverError(res.error);
      return;
    }

    setSolverResult(res.data);
    setSolverHistory((prev) => [
      {
        id: `solve-${Date.now()}`,
        question: query,
        mode: chosenMode,
        result: res.data,
      },
      ...prev.slice(0, 5),
    ]);
  };

  const currentQuestion = activeQuiz ? activeQuiz.questions[currentIdx] : null;
  const answeredCount = activeQuiz ? Object.keys(answers).length : 0;
  const scoreCount = activeQuiz
    ? activeQuiz.questions.reduce(
        (sum, q, idx) => (answers[idx] === q.correctIndex ? sum + 1 : sum),
        0
      )
    : 0;
  const missedQuestions = activeQuiz
    ? activeQuiz.questions.filter((q, idx) => answers[idx] !== q.correctIndex)
    : [];

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Study Desk Header & Stats Bar */}
      <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
        <div>
          <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary">
            All 6 Sections · 20 Racks · 720 Books · Easy / Medium / Hard
          </span>
          <h2 className="font-headline text-headline-lg text-light-on-surface mt-0.5">
            Extended Book &amp; Section Quizzes + AI Solver
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Launch Easy, Medium, or Hard extended quizzes for every library section, rack, and all 720 books, or solve questions step-by-step with AI.
          </p>
        </div>

        {/* Quiz Scoreboard Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm shrink-0">
          <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm text-center">
            <span className="block font-mono text-title-lg font-bold text-light-on-surface tabular-nums">
              {quizStats.completed}
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Quizzes Solved
            </span>
          </div>
          <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm text-center">
            <span className="block font-mono text-title-lg font-bold text-light-primary tabular-nums">
              {overallAccuracyPct}%
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Accuracy
            </span>
          </div>
          <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm text-center">
            <span className="block font-mono text-title-lg font-bold text-light-secondary tabular-nums">
              {quizStats.bestAccuracy}%
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Best Score
            </span>
          </div>
          <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm text-center">
            <span className="block font-mono text-title-lg font-bold text-light-on-surface tabular-nums">
              {quizStats.streak}
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Pass Streak
            </span>
          </div>
        </div>
      </section>

      {/* Sub-mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div
          className="inline-flex rounded-lg border border-light-outline-variant bg-light-surface-container-low p-1 gap-1"
          role="tablist"
          aria-label="Quiz and AI Desk modes"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'quiz'}
            onClick={() => setActiveTab('quiz')}
            className={`inline-flex items-center gap-gutter-xs rounded-md px-gutter-lg py-gutter-sm font-label text-label-lg transition-colors cursor-pointer ${
              activeTab === 'quiz'
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              quiz
            </span>
            <span>Section &amp; Book Quizzes</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'concepts'}
            onClick={() => setActiveTab('concepts')}
            className={`inline-flex items-center gap-gutter-xs rounded-md px-gutter-lg py-gutter-sm font-label text-label-lg transition-colors cursor-pointer ${
              activeTab === 'concepts'
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              smart_display
            </span>
            <span>Concept Videos &amp; Verifier</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'solver'}
            onClick={() => setActiveTab('solver')}
            className={`inline-flex items-center gap-gutter-xs rounded-md px-gutter-lg py-gutter-sm font-label text-label-lg transition-colors cursor-pointer ${
              activeTab === 'solver'
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              bolt
            </span>
            <span>AI Problem Solver &amp; Q&amp;A</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {seenCount > 0 && (
            <button
              type="button"
              onClick={handleClearSeenHistory}
              title="Reset tracked seen questions so previously solved sets can reappear"
              className="inline-flex items-center gap-1 rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-mono text-[11px] text-light-on-surface-variant hover:text-light-primary cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                restart_alt
              </span>
              <span>Zero-Repeat Active ({seenCount} seen)</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenReader(selectedBookId || activeReadingBook.id)}
            className="inline-flex items-center gap-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface hover:bg-light-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              menu_book
            </span>
            <span>
              Open{' '}
              {(
                ALL_BOOKS.find((b) => b.id === selectedBookId) || activeReadingBook
              ).title.slice(0, 28)}
            </span>
          </button>
        </div>
      </div>

      {/* TAB 1: QUIZ ARENA */}
      {activeTab === 'quiz' && (
        <div className="flex flex-col gap-gutter-xl">
          {!activeQuiz ? (
            <>
              {/* Extended Quiz Launcher + Difficulty Configurator */}
              <section className="rounded-xl border border-brass/50 bg-walnut-deep text-parchment p-gutter-xl shadow-md flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
                  <div>
                    <span className="font-mono text-mono-sm uppercase tracking-wider text-brass-light">
                      Extended Quiz Builder · Instant &amp; AI Modes
                    </span>
                    <h3 className="font-headline text-headline-md text-parchment mt-0.5">
                      Configure Any Section, Rack, or Volume Quiz (Easy / Medium / Hard)
                    </h3>
                  </div>
                  <span className="font-mono text-mono-sm text-parchment-edge">
                    5–15 Questions · All 720 Volumes
                  </span>
                </div>

                {/* Difficulty Tier Segmented Picker & Length Picker */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch border-b border-parchment-edge/20 pb-gutter-md">
                  <div className="lg:col-span-8 flex flex-col gap-1">
                    <span className="font-label text-label-sm text-parchment-edge">
                      Select Difficulty Level
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {DIFFICULTY_OPTIONS.map((opt) => {
                        const active = quizDifficulty === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setQuizDifficulty(opt.value)}
                            className={`rounded-md border px-gutter-md py-gutter-xs text-left transition-colors cursor-pointer ${
                              active
                                ? 'border-brass-light bg-brass-light text-walnut-deep'
                                : 'border-parchment-edge/30 bg-walnut-mid text-parchment hover:border-brass-light/70'
                            }`}
                          >
                            <span className="block font-label text-label-lg font-bold">
                              {opt.label}
                            </span>
                            <span
                              className={`block font-body text-[12px] leading-tight ${
                                active ? 'text-walnut-deep/85' : 'text-parchment-edge'
                              }`}
                            >
                              {opt.desc}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="lg:col-span-4 flex flex-col gap-1">
                    <label
                      htmlFor="quiz-length-select"
                      className="font-label text-label-sm text-parchment-edge"
                    >
                      Extended Question Count
                    </label>
                    <select
                      id="quiz-length-select"
                      value={quizCount}
                      onChange={(e) => setQuizCount(Number(e.target.value))}
                      className="h-full min-h-[48px] rounded-md border border-parchment-edge/30 bg-walnut-mid px-gutter-md py-gutter-sm font-body text-body-md text-parchment focus:outline-none focus:border-brass-light"
                    >
                      <option value={5}>5 Questions (Quick Sprint)</option>
                      <option value={8}>8 Questions (Standard)</option>
                      <option value={10}>10 Questions (Extended)</option>
                      <option value={12}>12 Questions (Extended Deep)</option>
                      <option value={15}>15 Questions (Full Marathon)</option>
                    </select>
                  </div>
                </div>

                {/* Scope & Target Selection */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end">
                  <div className="md:col-span-3 flex flex-col gap-1">
                    <label
                      htmlFor="quiz-scope-select"
                      className="font-label text-label-sm text-parchment-edge"
                    >
                      Quiz Scope
                    </label>
                    <select
                      id="quiz-scope-select"
                      value={quizScope}
                      onChange={(e) => setQuizScope(e.target.value as QuizScope)}
                      className="rounded-md border border-parchment-edge/30 bg-walnut-mid px-gutter-md py-gutter-sm font-body text-body-md text-parchment focus:outline-none focus:border-brass-light"
                    >
                      <option value="book">Specific Book (720 Volumes)</option>
                      <option value="section">Library Section (All 6 Sections)</option>
                      <option value="rack">Discipline Rack (Racks A–T)</option>
                      <option value="topic">Custom Study Topic (AI)</option>
                    </select>
                  </div>

                  {quizScope === 'book' && (
                    <div className="md:col-span-5 flex flex-col gap-1">
                      <label
                        htmlFor="quiz-book-select"
                        className="font-label text-label-sm text-parchment-edge"
                      >
                        Select Book ({ALL_BOOKS.length} Volumes)
                      </label>
                      <select
                        id="quiz-book-select"
                        value={selectedBookId}
                        onChange={(e) => setSelectedBookId(e.target.value)}
                        className="rounded-md border border-parchment-edge/30 bg-walnut-mid px-gutter-md py-gutter-sm font-body text-body-md text-parchment focus:outline-none focus:border-brass-light"
                      >
                        {ALL_BOOKS.map((b) => (
                          <option key={b.id} value={b.id}>
                            [Rack {b.rackCode}] {b.title} — {b.author}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {quizScope === 'section' && (
                    <div className="md:col-span-5 flex flex-col gap-1">
                      <label
                        htmlFor="quiz-section-select"
                        className="font-label text-label-sm text-parchment-edge"
                      >
                        Library Section
                      </label>
                      <select
                        id="quiz-section-select"
                        value={selectedSectionId}
                        onChange={(e) => setSelectedSectionId(e.target.value)}
                        className="rounded-md border border-parchment-edge/30 bg-walnut-mid px-gutter-md py-gutter-sm font-body text-body-md text-parchment focus:outline-none focus:border-brass-light"
                      >
                        {SECTIONS.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({s.rackIds.length} Racks)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {quizScope === 'rack' && (
                    <div className="md:col-span-5 flex flex-col gap-1">
                      <label
                        htmlFor="quiz-rack-select"
                        className="font-label text-label-sm text-parchment-edge"
                      >
                        Discipline Rack
                      </label>
                      <select
                        id="quiz-rack-select"
                        value={selectedRackId}
                        onChange={(e) => setSelectedRackId(e.target.value)}
                        className="rounded-md border border-parchment-edge/30 bg-walnut-mid px-gutter-md py-gutter-sm font-body text-body-md text-parchment focus:outline-none focus:border-brass-light"
                      >
                        {RACKS.map((r) => (
                          <option key={r.id} value={r.id}>
                            Rack {r.code}: {r.name} ({r.books.length} books)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Topic Input */}
                  <div className="md:col-span-4 flex flex-col gap-1">
                    <label
                      htmlFor="quiz-ai-topic"
                      className="font-label text-label-sm text-parchment-edge"
                    >
                      {quizScope === 'topic' ? 'Topic or Exam Subject' : 'Optional AI Sub-topic Focus'}
                    </label>
                    <input
                      id="quiz-ai-topic"
                      type="text"
                      value={aiTopic}
                      onChange={(e) => setAiTopic(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          void handleGenerateAiQuiz();
                        }
                      }}
                      placeholder={
                        quizScope === 'topic'
                          ? 'e.g. Organic Chemistry, Naruto Chunin Arc...'
                          : 'Leave blank for full book/section quiz'
                      }
                      className="rounded-md border border-parchment-edge/30 bg-walnut-mid px-gutter-md py-gutter-sm font-body text-body-md text-parchment placeholder:text-parchment-edge/60 focus:outline-none focus:border-brass-light"
                    />
                  </div>

                  {/* Launch Actions */}
                  <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-gutter-md pt-1">
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      {quizScope !== 'topic' && (
                        <button
                          type="button"
                          onClick={handleLaunchCurrentScopeBuilt}
                          className="inline-flex items-center gap-gutter-sm rounded-md bg-brass-light px-gutter-xl py-gutter-sm font-label text-label-lg text-walnut-deep hover:bg-brass cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            play_arrow
                          </span>
                          <span>
                            Start {quizDifficulty.toUpperCase()} Extended Quiz ({quizCount} Qs)
                          </span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={quizGenerating}
                        onClick={() => void handleGenerateAiQuiz()}
                        className={`inline-flex items-center gap-gutter-sm rounded-md px-gutter-lg py-gutter-sm font-label text-label-lg disabled:opacity-60 cursor-pointer ${
                          quizScope === 'topic'
                            ? 'bg-brass-light text-walnut-deep hover:bg-brass'
                            : 'border border-brass-light/60 bg-walnut-mid text-parchment hover:bg-walnut-light'
                        }`}
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          {quizGenerating ? 'progress_activity' : 'auto_awesome'}
                        </span>
                        <span>
                          {quizGenerating
                            ? 'Generating AI Quiz...'
                            : `Generate Fresh AI ${quizDifficulty.toUpperCase()} Quiz`}
                        </span>
                      </button>
                    </div>

                    {quizGenError && (
                      <p className="font-body text-body-md text-brass-light bg-walnut-mid/90 border border-brass/50 rounded-md px-gutter-md py-gutter-xs">
                        {quizGenError}
                      </p>
                    )}
                  </div>
                </div>
              </section>

              {/* ALL 6 LIBRARY SECTIONS: DIRECT EASY / MEDIUM / HARD QUIZZES */}
              <section className="flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary">
                      Every Section Covered
                    </span>
                    <h3 className="font-headline text-headline-md text-light-on-surface">
                      Section Extended Quizzes (All 6 Conservatory Sections)
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      Pick Easy, Medium, or Hard directly on any section or individual discipline rack.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
                  {SECTIONS.map((sec) => {
                    const secRacks = sec.rackIds
                      .map((id) => RACKS.find((r) => r.id === id))
                      .filter((r): r is NonNullable<typeof r> => Boolean(r));
                    const totalVols = secRacks.reduce((sum, r) => sum + r.books.length, 0);

                    return (
                      <article
                        key={sec.id}
                        className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary">
                              {secRacks.map((r) => `Rack ${r.code}`).join(' · ')}
                            </span>
                            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                              {totalVols} Books
                            </span>
                          </div>
                          <h4 className="font-headline text-title-lg text-light-on-surface mt-1">
                            {sec.name}
                          </h4>
                          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                            {sec.desc}
                          </p>

                          {/* Rack quick buttons inside section */}
                          <div className="mt-gutter-sm flex flex-wrap gap-1.5">
                            {secRacks.map((rack) => (
                              <button
                                key={rack.id}
                                type="button"
                                onClick={() => handleLaunchBuiltRackQuiz(rack.id, quizDifficulty, quizCount)}
                                className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-0.5 font-mono text-[11px] text-light-on-surface hover:border-light-primary hover:text-light-primary cursor-pointer"
                                title={`Start ${quizDifficulty} quiz for Rack ${rack.code}: ${rack.name}`}
                              >
                                Rack {rack.code}: {rack.name}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Direct Easy / Medium / Hard Section Quiz Buttons */}
                        <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-light-outline-variant">
                          {(['easy', 'medium', 'hard'] as const).map((level) => (
                            <button
                              key={level}
                              type="button"
                              onClick={() => handleLaunchBuiltSectionQuiz(sec.id, level, Math.max(10, quizCount))}
                              className={`rounded-md py-gutter-xs px-2 font-label text-label-sm capitalize transition-colors cursor-pointer ${
                                level === 'easy'
                                  ? 'border border-emerald-700/35 bg-emerald-50 text-emerald-950 hover:bg-emerald-100'
                                  : level === 'medium'
                                    ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                                    : 'bg-walnut-deep text-brass-light hover:bg-walnut-mid'
                              }`}
                            >
                              {level}
                            </button>
                          ))}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>

              {/* EVERY BOOK EXTENDED QUIZ EXPLORER (ALL 720 BOOKS BY SECTION & RACK) */}
              <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-end justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
                  <div>
                    <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary">
                      Every Book Cataloged ({ALL_BOOKS.length} Books)
                    </span>
                    <h3 className="font-headline text-headline-md text-light-on-surface mt-0.5">
                      Extended Quizzes for Every Section Book
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      Choose any section, filter by rack or search by title/author, and launch Easy, Medium, or Hard extended quizzes ({quizCount} questions) for any volume.
                    </p>
                  </div>

                  <div className="w-full sm:w-72">
                    <label htmlFor="explorer-book-search" className="sr-only">
                      Search any book for quiz
                    </label>
                    <input
                      id="explorer-book-search"
                      type="text"
                      value={explorerSearch}
                      onChange={(e) => setExplorerSearch(e.target.value)}
                      placeholder="Search any of 720 books or authors..."
                      className="w-full rounded-md border border-light-outline-variant bg-parchment px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary"
                    />
                  </div>
                </div>

                {/* Section Tabs */}
                {!explorerSearch.trim() && (
                  <div className="flex flex-col gap-gutter-sm">
                    <div className="flex flex-wrap gap-1.5">
                      {SECTIONS.map((sec) => {
                        const active = explorerSectionId === sec.id;
                        return (
                          <button
                            key={sec.id}
                            type="button"
                            onClick={() => {
                              setExplorerSectionId(sec.id);
                              setExplorerRackId('all');
                            }}
                            className={`rounded-md border px-gutter-md py-gutter-xs font-label text-label-sm transition-colors cursor-pointer ${
                              active
                                ? 'border-light-primary bg-light-primary text-light-on-primary'
                                : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
                            }`}
                          >
                            {sec.name}
                          </button>
                        );
                      })}
                    </div>

                    {/* Rack Sub-Filter inside selected section */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant mr-1">
                        Filter Rack:
                      </span>
                      <button
                        type="button"
                        onClick={() => setExplorerRackId('all')}
                        className={`rounded px-2.5 py-1 font-label text-label-sm cursor-pointer border ${
                          explorerRackId === 'all'
                            ? 'border-brass bg-parchment text-walnut-deep font-semibold'
                            : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface'
                        }`}
                      >
                        All in Section ({explorerSection.rackIds.length * 36})
                      </button>
                      {explorerRacks.map((rack) => (
                        <button
                          key={rack.id}
                          type="button"
                          onClick={() => setExplorerRackId(rack.id)}
                          className={`rounded px-2.5 py-1 font-label text-label-sm cursor-pointer border ${
                            explorerRackId === rack.id
                              ? 'border-brass bg-parchment text-walnut-deep font-semibold'
                              : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface'
                          }`}
                        >
                          Rack {rack.code}: {rack.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Book List Grid */}
                <div className="text-right font-mono text-mono-sm text-light-secondary tabular-nums">
                  Showing {explorerBooks.length} volume{explorerBooks.length === 1 ? '' : 's'} · {quizCount} questions per launch
                </div>

                {explorerBooks.length === 0 ? (
                  <p className="font-body text-body-md text-light-on-surface-variant text-center py-gutter-lg">
                    No books matched &ldquo;{explorerSearch}&rdquo;. Try another title or author name.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md max-h-[680px] overflow-y-auto pr-1">
                    {explorerBooks.map((book) => {
                      const brief = getBookPublicationBrief(book);
                      return (
                        <article
                          key={book.id}
                          className="rounded-lg border border-light-outline-variant bg-parchment/75 p-gutter-md flex flex-col justify-between gap-gutter-sm"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[11px] uppercase tracking-wider text-light-secondary">
                                Rack {book.rackCode} · {book.rackName}
                              </span>
                              <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                                {brief.publishedYear}
                              </span>
                            </div>
                            <h4 className="font-headline text-title-md text-light-on-surface mt-0.5 leading-snug">
                              {book.title}
                            </h4>
                            <p className="font-body text-body-sm text-light-on-surface-variant">
                              {book.author} · {book.pages} pages
                            </p>
                          </div>

                          <div className="flex flex-col gap-1.5 pt-1 border-t border-parchment-edge">
                            <div className="grid grid-cols-3 gap-1">
                              {(['easy', 'medium', 'hard'] as const).map((level) => (
                                <button
                                  key={level}
                                  type="button"
                                  onClick={() => handleLaunchBuiltBookQuiz(book, level, quizCount)}
                                  className={`rounded py-1 px-1.5 font-label text-[12px] font-semibold capitalize transition-colors cursor-pointer ${
                                    level === 'easy'
                                      ? 'border border-emerald-700/35 bg-emerald-50 text-emerald-950 hover:bg-emerald-100'
                                      : level === 'medium'
                                        ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                                        : 'bg-walnut-deep text-brass-light hover:bg-walnut-mid'
                                  }`}
                                >
                                  {level}
                                </button>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={() => onOpenReader(book.id)}
                              className="text-left font-label text-[12px] text-light-primary hover:underline cursor-pointer"
                            >
                              Read Book Before Quiz →
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          ) : !quizSubmitted && currentQuestion ? (
            /* ACTIVE QUIZ RUNNER */
            <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
              {/* Runner Header */}
              <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
                <div>
                  <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary">
                    {activeQuiz.subtitle} · {activeQuiz.difficulty.toUpperCase()} LEVEL
                  </span>
                  <h3 className="font-headline text-headline-md text-light-on-surface mt-0.5">
                    {activeQuiz.title}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-sm">
                  {activeQuiz.context && activeQuiz.context.scope !== 'topic' && (
                    <div
                      className="inline-flex rounded-md border border-light-outline-variant bg-light-surface-container-low p-0.5 gap-0.5"
                      role="group"
                      aria-label="Switch quiz difficulty level"
                    >
                      {(['easy', 'medium', 'hard'] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => handleSwitchSessionDifficulty(lvl)}
                          className={`rounded px-2 py-0.5 font-label text-[12px] capitalize cursor-pointer ${
                            activeQuiz.difficulty === lvl
                              ? 'bg-light-primary text-light-on-primary font-semibold'
                              : 'text-light-on-surface hover:bg-light-surface-container'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  )}

                  <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
                    Time {formatElapsed(elapsedSec)}
                  </span>
                  <span className="font-mono text-mono-sm tabular-nums font-semibold text-light-primary">
                    {answeredCount} / {activeQuiz.questions.length} Answered
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveQuiz(null)}
                    className="rounded-md border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                  >
                    Exit Quiz
                  </button>
                </div>
              </div>

              {/* Question Number Strip & Extend Quiz Action */}
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeQuiz.questions.map((q, idx) => {
                    const chosen = answers[idx];
                    const isAnswered = typeof chosen === 'number';
                    const isCorrect = isAnswered && chosen === q.correctIndex;
                    const isCurrent = idx === currentIdx;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentIdx(idx)}
                        className={`h-8 min-w-8 rounded px-2 font-mono text-mono-sm font-semibold transition-colors cursor-pointer border ${
                          isCurrent
                            ? 'border-light-primary bg-light-primary text-light-on-primary'
                            : isAnswered
                              ? isCorrect
                                ? 'border-emerald-700/40 bg-emerald-50 text-emerald-900'
                                : 'border-rose-700/40 bg-rose-50 text-rose-900'
                              : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={extendingQuiz}
                  onClick={() => void handleExtendActiveQuizWithAi()}
                  className="inline-flex items-center gap-1 rounded-md border border-brass/60 bg-walnut-deep px-3 py-1 font-label text-label-sm text-brass-light hover:bg-walnut-mid disabled:opacity-60 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    {extendingQuiz ? 'progress_activity' : 'add_circle'}
                  </span>
                  <span>
                    {extendingQuiz ? 'Adding AI Questions...' : '+5 AI Extended Questions'}
                  </span>
                </button>
              </div>

              {quizGenError && (
                <p className="rounded-md border border-rose-300 bg-rose-50 px-gutter-md py-gutter-xs font-body text-body-sm text-rose-900">
                  {quizGenError}
                </p>
              )}

              {/* Current Question Body */}
              <div className="rounded-lg border border-parchment-edge bg-parchment p-gutter-lg text-light-on-surface flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary">
                    Question {currentIdx + 1} of {activeQuiz.questions.length} ·{' '}
                    {activeQuiz.difficulty.toUpperCase()}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedHints((prev) => ({
                          ...prev,
                          [currentIdx]: !prev[currentIdx],
                        }))
                      }
                      className="rounded border border-parchment-edge bg-parchment-deep/30 px-2.5 py-1 font-label text-label-sm text-walnut-deep hover:bg-parchment-edge/60 cursor-pointer"
                    >
                      {revealedHints[currentIdx] ? 'Hide Hint' : 'Show Hint'}
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(questionAiExplain[currentIdx]?.loading)}
                      onClick={() => void handleAskAiAboutQuizQuestion(currentIdx, currentQuestion)}
                      className="inline-flex items-center gap-1 rounded bg-walnut-deep px-3 py-1 font-label text-label-sm text-parchment hover:bg-walnut-mid disabled:opacity-60 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        bolt
                      </span>
                      <span>
                        {questionAiExplain[currentIdx]?.loading
                          ? 'AI Solving...'
                          : 'Solve / Explain with AI'}
                      </span>
                    </button>
                  </div>
                </div>

                <p className="font-headline text-title-lg text-light-on-surface leading-snug">
                  {currentQuestion.question}
                </p>

                {revealedHints[currentIdx] && (
                  <p className="rounded-md border border-brass/50 bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface-variant">
                    <strong className="text-light-secondary">Hint:</strong> {currentQuestion.hint}
                  </p>
                )}

                {/* Multiple Choice Options */}
                <div className="grid grid-cols-1 gap-2.5 mt-1">
                  {currentQuestion.options.map((opt, optIdx) => {
                    const chosenIdx = answers[currentIdx];
                    const hasAnswered = typeof chosenIdx === 'number';
                    const isSelected = chosenIdx === optIdx;
                    const isCorrectOption = optIdx === currentQuestion.correctIndex;

                    let cardClasses =
                      'border-parchment-edge bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary';
                    if (hasAnswered) {
                      if (isCorrectOption) {
                        cardClasses =
                          'border-emerald-700 bg-emerald-50 text-emerald-950 font-semibold';
                      } else if (isSelected) {
                        cardClasses = 'border-rose-700 bg-rose-50 text-rose-950';
                      } else {
                        cardClasses =
                          'border-parchment-edge/60 bg-light-surface-container-low text-light-on-surface-variant opacity-80';
                      }
                    }

                    return (
                      <button
                        key={`${currentQuestion.id}-opt-${optIdx}`}
                        type="button"
                        disabled={hasAnswered}
                        onClick={() => handleSelectOption(currentIdx, optIdx)}
                        className={`flex items-center justify-between gap-gutter-md rounded-lg border px-gutter-md py-gutter-sm text-left transition-colors ${
                          hasAnswered ? 'cursor-default' : 'cursor-pointer'
                        } ${cardClasses}`}
                      >
                        <span className="flex items-center gap-gutter-sm min-w-0">
                          <span className="font-mono text-mono-sm font-bold shrink-0">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          <span className="font-body text-body-md">{opt}</span>
                        </span>
                        {hasAnswered && isCorrectOption && (
                          <span className="font-label text-label-sm text-emerald-800 shrink-0">
                            Correct
                          </span>
                        )}
                        {hasAnswered && isSelected && !isCorrectOption && (
                          <span className="font-label text-label-sm text-rose-800 shrink-0">
                            Your Choice
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Instant Explanation once answered */}
                {typeof answers[currentIdx] === 'number' && (
                  <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md">
                    <p className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
                      {answers[currentIdx] === currentQuestion.correctIndex
                        ? 'Correct Answer'
                        : 'Answer Explanation'}
                    </p>
                    <p className="font-body text-body-md text-light-on-surface mt-1">
                      {currentQuestion.explanation}
                    </p>
                  </div>
                )}

                {/* Inline AI Deep Explanation if requested */}
                {questionAiExplain[currentIdx]?.error && (
                  <p className="rounded-md border border-rose-300 bg-rose-50 px-gutter-md py-gutter-sm font-body text-body-md text-rose-900">
                    {questionAiExplain[currentIdx].error}
                  </p>
                )}

                {questionAiExplain[currentIdx]?.result && (
                  <div className="rounded-lg border border-brass/60 bg-walnut-deep text-parchment p-gutter-md flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-mono-sm uppercase tracking-wider text-brass-light">
                        AI Tutor Breakdown · {questionAiExplain[currentIdx].result.latencyMs} ms
                      </span>
                    </div>
                    <p className="font-body text-body-md text-parchment font-medium">
                      {questionAiExplain[currentIdx].result.directAnswer}
                    </p>
                    {questionAiExplain[currentIdx].result.stepByStep.length > 0 && (
                      <ol className="list-decimal pl-5 space-y-1 font-body text-body-md text-parchment-edge">
                        {questionAiExplain[currentIdx].result.stepByStep.map((step, sIdx) => (
                          <li key={sIdx}>{step}</li>
                        ))}
                      </ol>
                    )}
                  </div>
                )}
              </div>

              {/* Quiz Navigation Footer */}
              <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container disabled:opacity-45 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    chevron_left
                  </span>
                  <span>Previous</span>
                </button>

                <div className="flex items-center gap-gutter-sm">
                  {currentIdx < activeQuiz.questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentIdx((i) => Math.min(activeQuiz.questions.length - 1, i + 1))
                      }
                      className="inline-flex items-center gap-1 rounded-md bg-light-primary px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-primary hover:bg-light-primary-container cursor-pointer"
                    >
                      <span>Next Question</span>
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        chevron_right
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmitQuiz}
                      className="inline-flex items-center gap-1 rounded-md bg-brass-light px-gutter-xl py-gutter-sm font-label text-label-lg text-walnut-deep hover:bg-brass cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        task_alt
                      </span>
                      <span>Finish &amp; Score Quiz</span>
                    </button>
                  )}
                </div>
              </div>
            </section>
          ) : (
            /* QUIZ SCORECARD & REVIEW */
            activeQuiz && (
              <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
                <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
                  <div>
                    <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary">
                      Quiz Completed · {activeQuiz.difficulty.toUpperCase()} · {formatElapsed(elapsedSec)}
                    </span>
                    <h3 className="font-headline text-headline-lg text-light-on-surface mt-0.5">
                      {activeQuiz.title}
                    </h3>
                  </div>

                  <div className="rounded-lg border border-brass/50 bg-walnut-deep text-parchment px-gutter-lg py-gutter-sm text-center">
                    <span className="block font-display text-headline-lg font-bold text-brass-light tabular-nums">
                      {scoreCount} / {activeQuiz.questions.length}
                    </span>
                    <span className="font-mono text-mono-sm text-parchment-edge">
                      {Math.round((scoreCount / activeQuiz.questions.length) * 100)}% Accuracy
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-gutter-sm">
                  {missedQuestions.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        startQuizSession({
                          ...activeQuiz,
                          title: `${activeQuiz.title} — Missed Drill`,
                          questions: missedQuestions,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-md bg-light-primary px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-primary hover:bg-light-primary-container cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        replay
                      </span>
                      <span>Retry {missedQuestions.length} Missed</span>
                    </button>
                  )}

                  {activeQuiz.context && activeQuiz.context.scope !== 'topic' && (
                    <button
                      type="button"
                      onClick={() => {
                        const nextLvl: QuizDifficulty =
                          activeQuiz.difficulty === 'easy'
                            ? 'medium'
                            : activeQuiz.difficulty === 'medium'
                              ? 'hard'
                              : 'easy';
                        handleSwitchSessionDifficulty(nextLvl);
                      }}
                      className="inline-flex items-center gap-1 rounded-md bg-walnut-deep px-gutter-lg py-gutter-sm font-label text-label-lg text-brass-light hover:bg-walnut-mid cursor-pointer"
                    >
                      <span>
                        Try{' '}
                        {activeQuiz.difficulty === 'easy'
                          ? 'Medium'
                          : activeQuiz.difficulty === 'medium'
                            ? 'Hard'
                            : 'Easy'}{' '}
                        Level
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={extendingQuiz}
                    onClick={() => void handleExtendActiveQuizWithAi()}
                    className="inline-flex items-center gap-1 rounded-md border border-brass bg-parchment px-gutter-lg py-gutter-sm font-label text-label-lg text-walnut-deep hover:bg-parchment-edge cursor-pointer"
                  >
                    <span>{extendingQuiz ? 'Adding AI Questions...' : '+5 AI Extended Questions'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const ctx = activeQuiz.context;
                      if (ctx?.scope === 'book' && ctx.bookId) {
                        const target = ALL_BOOKS.find((b) => b.id === ctx.bookId);
                        if (target) {
                          handleLaunchBuiltBookQuiz(target, activeQuiz.difficulty, activeQuiz.questions.length);
                          return;
                        }
                      }
                      if (ctx?.scope === 'rack' && ctx.rackId) {
                        handleLaunchBuiltRackQuiz(ctx.rackId, activeQuiz.difficulty, activeQuiz.questions.length);
                        return;
                      }
                      if (ctx?.scope === 'section' && ctx.sectionId) {
                        handleLaunchBuiltSectionQuiz(ctx.sectionId, activeQuiz.difficulty, activeQuiz.questions.length);
                        return;
                      }
                      void handleGenerateAiQuiz(ctx?.topic || activeQuiz.title);
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                  >
                    <span>New Unseen Questions</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveQuiz(null)}
                    className="inline-flex items-center gap-1 rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                  >
                    <span>Choose Another Section / Book</span>
                  </button>
                </div>

                {quizGenError && (
                  <p className="rounded-md border border-rose-300 bg-rose-50 px-gutter-md py-gutter-xs font-body text-body-sm text-rose-900">
                    {quizGenError}
                  </p>
                )}

                {/* Review All Questions */}
                <div className="flex flex-col gap-gutter-md">
                  {activeQuiz.questions.map((q, idx) => {
                    const userChoice = answers[idx];
                    const isCorrect = userChoice === q.correctIndex;
                    return (
                      <article
                        key={q.id}
                        className="rounded-lg border border-light-outline-variant bg-parchment p-gutter-md flex flex-col gap-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-mono-sm font-semibold text-light-secondary">
                            Q{idx + 1} · {isCorrect ? 'Correct' : 'Missed'}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSolverInput(
                                `Explain step-by-step why the answer to "${q.question}" is "${q.options[q.correctIndex]}".`
                              );
                              setActiveTab('solver');
                            }}
                            className="font-label text-label-sm text-light-primary underline cursor-pointer"
                          >
                            Open in AI Solver
                          </button>
                        </div>
                        <p className="font-headline text-title-md text-light-on-surface">
                          {q.question}
                        </p>
                        <p className="font-body text-body-md text-light-on-surface-variant">
                          Your answer:{' '}
                          <strong>
                            {typeof userChoice === 'number'
                              ? q.options[userChoice]
                              : 'Not answered'}
                          </strong>{' '}
                          · Correct answer: <strong>{q.options[q.correctIndex]}</strong>
                        </p>
                        <p className="font-body text-body-md text-light-on-surface">
                          {q.explanation}
                        </p>
                      </article>
                    );
                  })}
                </div>
              </section>
            )
          )}
        </div>
      )}

      {/* TAB 2: ANIMATED CONCEPT EXPLANATION VIDEOS & VERIFIER */}
      {activeTab === 'concepts' && (
        <ConceptAnimationStudio
          initialBookId={selectedBookId}
          onOpenReaderById={(bookId) => onOpenReader(bookId)}
          onLaunchTopicQuiz={({ bookId, rackId }) => {
            setActiveTab('quiz');
            if (bookId) {
              const target = ALL_BOOKS.find((b) => b.id === bookId);
              if (target) {
                setQuizScope('book');
                setSelectedBookId(target.id);
                handleLaunchBuiltBookQuiz(target, quizDifficulty, quizCount);
                return;
              }
            }
            if (rackId) {
              setQuizScope('rack');
              setSelectedRackId(rackId);
              handleLaunchBuiltRackQuiz(rackId, quizDifficulty, quizCount);
            }
          }}
        />
      )}

      {/* TAB 3: AI PROBLEM SOLVER & FAST Q&A */}
      {activeTab === 'solver' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Left Column: Input & Controls */}
          <section className="lg:col-span-5 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div>
              <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary">
                Gemini AI Study Tutor
              </span>
              <h3 className="font-headline text-headline-md text-light-on-surface mt-0.5">
                Fast &amp; Accurate Problem Solver
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Ask math, coding, science, or book questions. Choose Fast Answer for rapid solutions or Deep Step-by-Step for full proofs.
              </p>
            </div>

            {/* Speed vs Depth Mode */}
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Response Mode
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSolverMode('fast')}
                  className={`rounded-md border px-gutter-md py-gutter-sm font-label text-label-sm cursor-pointer transition-colors ${
                    solverMode === 'fast'
                      ? 'border-light-primary bg-light-primary text-light-on-primary'
                      : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface'
                  }`}
                >
                  Fast Answer (Quick)
                </button>
                <button
                  type="button"
                  onClick={() => setSolverMode('deep')}
                  className={`rounded-md border px-gutter-md py-gutter-sm font-label text-label-sm cursor-pointer transition-colors ${
                    solverMode === 'deep'
                      ? 'border-light-primary bg-light-primary text-light-on-primary'
                      : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface'
                  }`}
                >
                  Deep Solve (Step-by-Step)
                </button>
              </div>
            </div>

            {/* Optional Book Context */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor="solver-book-context"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                Book Reference Context (Optional)
              </label>
              <select
                id="solver-book-context"
                value={solverBookId}
                onChange={(e) => setSolverBookId(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
              >
                <option value="none">General Study (No Specific Volume)</option>
                {ALL_BOOKS.map((b) => (
                  <option key={b.id} value={b.id}>
                    [Rack {b.rackCode}] {b.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Prompt Input */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor="solver-question-input"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                Your Question or Problem
              </label>
              <textarea
                id="solver-question-input"
                rows={4}
                value={solverInput}
                onChange={(e) => setSolverInput(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                    e.preventDefault();
                    void handleRunSolver();
                  }
                }}
                placeholder="Type an equation, concept, code snippet, or chapter question..."
                className="w-full rounded-md border border-light-outline-variant bg-parchment px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary"
              />
            </div>

            <button
              type="button"
              disabled={solverLoading}
              onClick={() => void handleRunSolver()}
              className="inline-flex items-center justify-center gap-gutter-sm rounded-md bg-light-primary px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {solverLoading ? 'progress_activity' : 'bolt'}
              </span>
              <span>
                {solverLoading
                  ? solverMode === 'fast'
                    ? 'Solving Fast...'
                    : 'Computing Deep Derivation...'
                  : solverMode === 'fast'
                    ? 'Solve Fast'
                    : 'Solve Step-by-Step'}
              </span>
            </button>

            {solverError && (
              <p className="rounded-md border border-rose-300 bg-rose-50 px-gutter-md py-gutter-sm font-body text-body-md text-rose-900">
                {solverError}
              </p>
            )}

            {/* Quick Example Problems */}
            <div className="flex flex-col gap-1.5 border-t border-light-outline-variant pt-gutter-sm">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Quick Example Problems
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_PROMPTS.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => void handleRunSolver(sample.prompt, sample.mode)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1 font-label text-label-sm text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Right Column: Structured Answer & Session History */}
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            {solverResult ? (
              <section className="rounded-xl border border-brass/50 bg-parchment p-gutter-xl shadow-sm flex flex-col gap-gutter-md text-light-on-surface">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-parchment-edge pb-gutter-sm">
                  <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary">
                    {solverResult.mode === 'fast' ? 'Fast Answer' : 'Deep Derivation'} ·{' '}
                    {solverResult.latencyMs} ms
                    {solverResult.bookTitle ? ` · ${solverResult.bookTitle}` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('quiz');
                      void handleGenerateAiQuiz(solverInput.slice(0, 140));
                    }}
                    className="rounded border border-light-primary/40 bg-light-surface-container-lowest px-3 py-1 font-label text-label-sm text-light-primary hover:bg-light-surface-container cursor-pointer"
                  >
                    Turn Into Extended Quiz
                  </button>
                </div>

                {/* Direct Answer Box */}
                <div className="rounded-lg bg-walnut-deep text-parchment p-gutter-lg">
                  <span className="font-mono text-mono-sm uppercase tracking-wider text-brass-light">
                    Direct Answer
                  </span>
                  <p className="font-body text-body-lg text-parchment mt-1 whitespace-pre-line">
                    {solverResult.directAnswer}
                  </p>
                </div>

                {/* Step-by-Step */}
                {solverResult.stepByStep.length > 0 && (
                  <div>
                    <h4 className="font-headline text-title-md text-light-on-surface">
                      Step-by-Step Solution
                    </h4>
                    <ol className="list-decimal pl-5 mt-2 space-y-2 font-body text-body-md text-light-on-surface">
                      {solverResult.stepByStep.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ol>
                  </div>
                )}

                {/* Key Concept & Quick Check */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md pt-1">
                  {solverResult.keyConcept && (
                    <div className="rounded-lg border border-parchment-edge bg-light-surface-container-lowest p-gutter-md">
                      <span className="font-mono text-mono-sm uppercase text-light-secondary">
                        Core Principle
                      </span>
                      <p className="font-body text-body-md text-light-on-surface mt-1">
                        {solverResult.keyConcept}
                      </p>
                    </div>
                  )}
                  {solverResult.quickCheck && (
                    <div className="rounded-lg border border-parchment-edge bg-light-surface-container-lowest p-gutter-md">
                      <span className="font-mono text-mono-sm uppercase text-light-secondary">
                        Quick Self-Check
                      </span>
                      <p className="font-body text-body-md text-light-on-surface mt-1">
                        {solverResult.quickCheck}
                      </p>
                    </div>
                  )}
                </div>
              </section>
            ) : (
              <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center">
                <span
                  className="material-symbols-outlined text-display-md text-light-secondary"
                  aria-hidden="true"
                >
                  psychology
                </span>
                <h4 className="font-headline text-title-lg text-light-on-surface mt-2">
                  Ready to Solve Your Next Question
                </h4>
                <p className="font-body text-body-md text-light-on-surface-variant max-w-md mx-auto mt-1">
                  Enter any problem on the left or click a quick sample prompt to receive an instant structured solution.
                </p>
              </section>
            )}

            {/* Recent Session Solutions */}
            {solverHistory.length > 1 && (
              <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-sm">
                <h4 className="font-headline text-title-md text-light-on-surface">
                  Recent Solutions in This Session
                </h4>
                <div className="flex flex-col gap-2">
                  {solverHistory.slice(1).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSolverInput(item.question);
                        setSolverMode(item.mode);
                        setSolverResult(item.result);
                      }}
                      className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm text-left hover:bg-light-surface-container cursor-pointer flex items-center justify-between gap-2"
                    >
                      <span className="font-body text-body-md text-light-on-surface truncate">
                        {item.question}
                      </span>
                      <span className="font-mono text-mono-sm text-light-secondary shrink-0">
                        {item.result.latencyMs} ms
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
