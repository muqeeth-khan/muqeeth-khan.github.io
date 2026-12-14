export type HelpTicketCategory =
  | 'book-request'
  | 'navigation'
  | 'reader-issue'
  | 'quiz-ai'
  | 'general';

export type HelpTicketPriority = 'normal' | 'urgent';
export type HelpTicketStatus = 'open' | 'resolved';

export interface HelpTicket {
  id: string;
  category: HelpTicketCategory;
  subject: string;
  details: string;
  priority: HelpTicketPriority;
  status: HelpTicketStatus;
  createdAt: string;
  relatedBookTitle?: string;
}

export type SavedNoteCategory = 'key-point' | 'formula' | 'quote' | 'exam-tip';

export interface SavedBookNotePoint {
  id: string;
  text: string;
  page?: number;
  category: SavedNoteCategory;
  pinned: boolean;
  createdAt: string;
}

export interface QuizStats {
  completed: number;
  totalCorrect: number;
  totalAnswered: number;
  bestAccuracy: number;
  streak: number;
}

export interface LibraryPersistedState {
  myShelf: string[];
  bookmarks: Record<string, number>;
  notes: Record<string, string>;
  savedNotebooks: Record<string, SavedBookNotePoint[]>;
  progress: Record<string, number>;
  readerFontPx: number;
  readerZoom: number;
  lastReadBookId: string;
  quizStats: QuizStats;
  helpTickets: HelpTicket[];
}

const STORAGE_KEY = 'shelfie_conservatory_v1';
const DB_NAME = 'genz_library_db';

export const DEFAULT_QUIZ_STATS: QuizStats = {
  completed: 0,
  totalCorrect: 0,
  totalAnswered: 0,
  bestAccuracy: 0,
  streak: 0,
};

export const DEFAULT_PERSISTED_STATE: LibraryPersistedState = {
  myShelf: ['maths-0', 'comics-0', 'science-0'],
  bookmarks: { 'maths-0': 14 },
  notes: {
    'maths-0': 'Review Euler identity proof and generalized Stokes theorem before exam.',
  },
  savedNotebooks: {
    'maths-0': [
      {
        id: 'nb-seed-1',
        text: 'Euler identity links e^(iπ) + 1 = 0 across exponential and trigonometric forms.',
        page: 14,
        category: 'formula',
        pinned: true,
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ],
  },
  progress: {},
  readerFontPx: 16,
  readerZoom: 100,
  lastReadBookId: 'maths-0',
  quizStats: { ...DEFAULT_QUIZ_STATS },
  helpTickets: [],
};

const VALID_HELP_CATEGORIES = new Set<HelpTicketCategory>([
  'book-request',
  'navigation',
  'reader-issue',
  'quiz-ai',
  'general',
]);

const VALID_NOTE_CATEGORIES = new Set<SavedNoteCategory>([
  'key-point',
  'formula',
  'quote',
  'exam-tip',
]);

export function sanitizeSavedNotebooks(
  raw: unknown
): Record<string, SavedBookNotePoint[]> {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PERSISTED_STATE.savedNotebooks };
  }
  const out: Record<string, SavedBookNotePoint[]> = {};
  for (const [bookId, list] of Object.entries(raw as Record<string, unknown>)) {
    if (!Array.isArray(list)) continue;
    const cleaned = list
      .filter((item): item is SavedBookNotePoint => {
        if (!item || typeof item !== 'object') return false;
        const candidate = item as Partial<SavedBookNotePoint>;
        return typeof candidate.id === 'string' && typeof candidate.text === 'string' && candidate.text.trim().length > 0;
      })
      .slice(0, 100)
      .map((item) => ({
        id: item.id.slice(0, 64),
        text: item.text.trim().slice(0, 1000),
        page:
          typeof item.page === 'number' && Number.isFinite(item.page) && item.page >= 1
            ? Math.floor(item.page)
            : undefined,
        category: VALID_NOTE_CATEGORIES.has(item.category) ? item.category : 'key-point',
        pinned: Boolean(item.pinned),
        createdAt:
          typeof item.createdAt === 'string' ? item.createdAt.slice(0, 40) : new Date().toISOString(),
      }));
    if (cleaned.length > 0) {
      out[bookId] = cleaned;
    }
  }
  return out;
}

export function loadPersistedState(): LibraryPersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PERSISTED_STATE };
    const parsed = JSON.parse(raw) as Partial<LibraryPersistedState>;
    const rawQuiz = parsed.quizStats;
    const rawTickets = Array.isArray(parsed.helpTickets) ? parsed.helpTickets : [];
    const helpTickets: HelpTicket[] = rawTickets
      .filter((t): t is HelpTicket => {
        if (!t || typeof t !== 'object') return false;
        return (
          typeof t.id === 'string' &&
          typeof t.subject === 'string' &&
          typeof t.details === 'string' &&
          VALID_HELP_CATEGORIES.has(t.category)
        );
      })
      .slice(0, 60)
      .map((t) => ({
        id: t.id.slice(0, 60),
        category: t.category,
        subject: t.subject.slice(0, 140),
        details: t.details.slice(0, 1500),
        priority: t.priority === 'urgent' ? 'urgent' : 'normal',
        status: t.status === 'resolved' ? 'resolved' : 'open',
        createdAt: typeof t.createdAt === 'string' ? t.createdAt.slice(0, 40) : new Date().toISOString(),
        relatedBookTitle:
          typeof t.relatedBookTitle === 'string' && t.relatedBookTitle.trim()
            ? t.relatedBookTitle.slice(0, 140)
            : undefined,
      }));

    return {
      myShelf: Array.isArray(parsed.myShelf) ? parsed.myShelf : DEFAULT_PERSISTED_STATE.myShelf,
      bookmarks: parsed.bookmarks && typeof parsed.bookmarks === 'object' ? parsed.bookmarks : DEFAULT_PERSISTED_STATE.bookmarks,
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : DEFAULT_PERSISTED_STATE.notes,
      savedNotebooks:
        parsed.savedNotebooks && typeof parsed.savedNotebooks === 'object'
          ? sanitizeSavedNotebooks(parsed.savedNotebooks)
          : { ...DEFAULT_PERSISTED_STATE.savedNotebooks },
      progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
      readerFontPx: typeof parsed.readerFontPx === 'number' ? parsed.readerFontPx : 16,
      readerZoom: typeof parsed.readerZoom === 'number' ? parsed.readerZoom : 100,
      lastReadBookId: typeof parsed.lastReadBookId === 'string' ? parsed.lastReadBookId : 'maths-0',
      quizStats:
        rawQuiz && typeof rawQuiz === 'object'
          ? {
              completed: typeof rawQuiz.completed === 'number' ? rawQuiz.completed : 0,
              totalCorrect: typeof rawQuiz.totalCorrect === 'number' ? rawQuiz.totalCorrect : 0,
              totalAnswered: typeof rawQuiz.totalAnswered === 'number' ? rawQuiz.totalAnswered : 0,
              bestAccuracy: typeof rawQuiz.bestAccuracy === 'number' ? rawQuiz.bestAccuracy : 0,
              streak: typeof rawQuiz.streak === 'number' ? rawQuiz.streak : 0,
            }
          : { ...DEFAULT_QUIZ_STATS },
      helpTickets,
    };
  } catch {
    return { ...DEFAULT_PERSISTED_STATE };
  }
}

export async function syncLibrarySession(payload: LibraryPersistedState): Promise<{ ok: boolean; engine: string }> {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore quota errors
  }

  if (typeof window === 'undefined' || !window.indexedDB) {
    return { ok: true, engine: 'localStorage' };
  }

  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains('sessions')) {
          req.result.createObjectStore('sessions');
        }
      };
      req.onsuccess = () => {
        try {
          const tx = req.result.transaction('sessions', 'readwrite');
          tx.objectStore('sessions').put(payload, 'active_user');
          tx.oncomplete = () => resolve({ ok: true, engine: 'indexedDB' });
          tx.onerror = () => resolve({ ok: true, engine: 'localStorage' });
        } catch {
          resolve({ ok: true, engine: 'localStorage' });
        }
      };
      req.onerror = () => resolve({ ok: true, engine: 'localStorage' });
    } catch {
      resolve({ ok: true, engine: 'localStorage' });
    }
  });
}
