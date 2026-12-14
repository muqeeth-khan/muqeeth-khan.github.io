import { Book, ChapterItem, Rack, Section } from '../data/libraryCatalog';
import {
  HelpTicket,
  HelpTicketCategory,
  HelpTicketPriority,
  HelpTicketStatus,
  LibraryPersistedState,
  QuizStats,
  SavedBookNotePoint,
  SavedNoteCategory,
} from '../utils/storage';

export interface ExternalBookInfo {
  schemaVersion?: number;
  bookId: string;
  source: string;
  aboutBook: string;
  publishedYear: string;
  authorName: string;
  authorBio: string;
  summary: string;
  sections?: string[];
  firstPublishYear: number | null;
  publishers: string[];
  subjects: string[];
  firstSentence: string | null;
  isbn: string | null;
  wikipediaUrl: string | null;
  authorWikipediaUrl?: string | null;
  openLibraryUrl: string | null;
  fetchedAt: string;
}

export interface AiBookPageData {
  bookId: string;
  page: number;
  sectionTitle: string;
  deepNote: string;
  workedExample: string;
  keyFact: string;
  model: string;
  cached: boolean;
}

export interface RacksResponse {
  sections: Section[];
  racks: Rack[];
  totalRacks: number;
}

export interface BooksSearchResponse {
  total: number;
  books: Book[];
}

export interface SpreadResponse {
  book: Book;
  leftPage: number;
  rightPage: number | null;
  currentChapter: ChapterItem;
  chapters: ChapterItem[];
  externalInfo?: ExternalBookInfo;
}

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
      ...options,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchSessionFromServer(): Promise<LibraryPersistedState | null> {
  return fetchJson<LibraryPersistedState>('/api/session');
}

export async function updateSessionPreferencesOnServer(
  prefs: Partial<Pick<LibraryPersistedState, 'readerFontPx' | 'readerZoom' | 'lastReadBookId'>>
): Promise<LibraryPersistedState | null> {
  return fetchJson<LibraryPersistedState>('/api/session', {
    method: 'PUT',
    body: JSON.stringify(prefs),
  });
}

export async function searchBooksOnServer(
  query: string,
  rackId?: string
): Promise<BooksSearchResponse | null> {
  const params = new URLSearchParams();
  if (query.trim()) params.set('q', query.trim());
  if (rackId && rackId !== 'all') params.set('rackId', rackId);
  return fetchJson<BooksSearchResponse>(`/api/books?${params.toString()}`);
}

export async function fetchBookSpreadFromServer(
  bookId: string,
  page: number
): Promise<SpreadResponse | null> {
  const params = new URLSearchParams({ page: String(page) });
  return fetchJson<SpreadResponse>(`/api/books/${encodeURIComponent(bookId)}/spread?${params.toString()}`);
}

export async function toggleShelfOnServer(
  bookId: string
): Promise<{ saved: boolean; myShelf: string[] } | null> {
  return fetchJson<{ saved: boolean; myShelf: string[] }>('/api/shelf/toggle', {
    method: 'POST',
    body: JSON.stringify({ bookId }),
  });
}

export async function toggleBookmarkOnServer(
  bookId: string,
  page: number
): Promise<{ bookmarked: boolean; bookmarks: Record<string, number> } | null> {
  return fetchJson<{ bookmarked: boolean; bookmarks: Record<string, number> }>(
    '/api/bookmarks/toggle',
    {
      method: 'POST',
      body: JSON.stringify({ bookId, page }),
    }
  );
}

export async function removeBookmarkOnServer(
  bookId: string
): Promise<{ bookmarks: Record<string, number> } | null> {
  return fetchJson<{ bookmarks: Record<string, number> }>(
    `/api/bookmarks/${encodeURIComponent(bookId)}`,
    { method: 'DELETE' }
  );
}

export async function updateNoteOnServer(
  bookId: string,
  note: string
): Promise<{ notes: Record<string, string> } | null> {
  return fetchJson<{ notes: Record<string, string> }>(
    `/api/notes/${encodeURIComponent(bookId)}`,
    {
      method: 'PUT',
      body: JSON.stringify({ note }),
    }
  );
}

export async function recordProgressOnServer(
  bookId: string,
  page: number
): Promise<{ lastReadBookId: string; progress: Record<string, number> } | null> {
  return fetchJson<{ lastReadBookId: string; progress: Record<string, number> }>(
    '/api/progress',
    {
      method: 'POST',
      body: JSON.stringify({ bookId, page }),
    }
  );
}

export async function fetchExternalBookInfo(bookId: string): Promise<ExternalBookInfo | null> {
  return fetchJson<ExternalBookInfo>(`/api/books/${encodeURIComponent(bookId)}/enrich`);
}

export interface AiSolveResponse {
  directAnswer: string;
  stepByStep: string[];
  keyConcept: string;
  quickCheck: string;
  mode: 'fast' | 'deep';
  model: string;
  latencyMs: number;
  bookTitle: string | null;
}

export interface GeneratedQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface AiQuizResponse {
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  questions: GeneratedQuizQuestion[];
  model: string;
  latencyMs: number;
}

export type ApiActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; status: number };

async function postJsonWithStatus<T>(url: string, body: unknown): Promise<ApiActionResult<T>> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const payload = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error:
          typeof payload?.error === 'string' && payload.error
            ? payload.error
            : `Request failed with status ${res.status}`,
      };
    }
    return { ok: true, data: payload };
  } catch {
    return {
      ok: false,
      status: 0,
      error: 'Network error reaching the library server. Please try again.',
    };
  }
}

export async function solveWithAi(params: {
  question: string;
  mode: 'fast' | 'deep';
  bookId?: string;
  chapterTitle?: string;
}): Promise<ApiActionResult<AiSolveResponse>> {
  return postJsonWithStatus<AiSolveResponse>('/api/ai/solve', params);
}

export interface ConceptAnimationScene {
  title: string;
  durationSec: number;
  narration: string;
  equation: string;
  keyVisualNote: string;
}

export type ConceptVisualMode =
  | 'calculus-tangent'
  | 'fourier-waves'
  | 'graph-path'
  | 'carnot-cycle'
  | 'quantum-slit'
  | 'mohr-stress'
  | 'phasor-bode'
  | 'action-potential'
  | 'orbital-kepler'
  | 'game-matrix';

export interface VerifiedConceptVideoPayload {
  verifiedTitle: string;
  discipline: string;
  difficultyBadge: string;
  verifiedStatus: string;
  whyItIsTough: string;
  commonMisconception: string;
  verifiedExplanation: string;
  governingFormula: string;
  visualMode: ConceptVisualMode;
  bookId: string;
  bookTitle: string;
  scenes: ConceptAnimationScene[];
  model: string;
  latencyMs: number;
}

export async function generateAiQuiz(params: {
  topic?: string;
  sectionId?: string;
  rackId?: string;
  bookId?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  count: number;
  avoidQuestions?: string[];
  variantHint?: number;
}): Promise<ApiActionResult<AiQuizResponse>> {
  return postJsonWithStatus<AiQuizResponse>('/api/ai/quiz', params);
}

export async function verifyConceptWithAi(params: {
  concept: string;
  rackId?: string;
  bookId?: string;
}): Promise<ApiActionResult<VerifiedConceptVideoPayload>> {
  return postJsonWithStatus<VerifiedConceptVideoPayload>('/api/concepts/verify', params);
}

export async function recordQuizStatsOnServer(
  correctCount: number,
  totalCount: number
): Promise<{ quizStats: QuizStats } | null> {
  return fetchJson<{ quizStats: QuizStats }>('/api/quiz/stats', {
    method: 'POST',
    body: JSON.stringify({ correctCount, totalCount }),
  });
}

export async function fetchAiBookPageContent(
  bookId: string,
  page: number,
  focusTopic?: string
): Promise<ApiActionResult<AiBookPageData>> {
  return postJsonWithStatus<AiBookPageData>(
    `/api/books/${encodeURIComponent(bookId)}/ai-page`,
    { page, focusTopic }
  );
}

async function requestJsonWithStatus<T>(
  url: string,
  method: 'POST' | 'PATCH' | 'DELETE',
  body?: unknown
): Promise<ApiActionResult<T>> {
  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const payload = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error:
          typeof payload?.error === 'string' && payload.error
            ? payload.error
            : `Request failed with status ${res.status}`,
      };
    }
    return { ok: true, data: payload };
  } catch {
    return {
      ok: false,
      status: 0,
      error: 'Network error reaching the library server. Please try again.',
    };
  }
}

export interface HelpDeskRecommendation {
  bookId: string;
  title: string;
  author: string;
  rackCode: string;
  rackName: string;
  shelf: number;
  spot: number;
  reason: string;
}

export interface HelpDeskAskResponse {
  answer: string;
  steps: string[];
  suggestedSection: string;
  recommendations: HelpDeskRecommendation[];
  model: string;
  latencyMs: number;
}

export async function fetchHelpTicketsFromServer(): Promise<{ tickets: HelpTicket[] } | null> {
  return fetchJson<{ tickets: HelpTicket[] }>('/api/help/tickets');
}

export async function createHelpTicketOnServer(params: {
  category: HelpTicketCategory;
  priority: HelpTicketPriority;
  subject: string;
  details: string;
  relatedBookTitle?: string;
}): Promise<ApiActionResult<{ ticket: HelpTicket; tickets: HelpTicket[] }>> {
  return requestJsonWithStatus<{ ticket: HelpTicket; tickets: HelpTicket[] }>(
    '/api/help/tickets',
    'POST',
    params
  );
}

export async function updateHelpTicketStatusOnServer(
  ticketId: string,
  status: HelpTicketStatus
): Promise<ApiActionResult<{ ticket: HelpTicket; tickets: HelpTicket[] }>> {
  return requestJsonWithStatus<{ ticket: HelpTicket; tickets: HelpTicket[] }>(
    `/api/help/tickets/${encodeURIComponent(ticketId)}`,
    'PATCH',
    { status }
  );
}

export async function deleteHelpTicketOnServer(
  ticketId: string
): Promise<ApiActionResult<{ tickets: HelpTicket[] }>> {
  return requestJsonWithStatus<{ tickets: HelpTicket[] }>(
    `/api/help/tickets/${encodeURIComponent(ticketId)}`,
    'DELETE'
  );
}

export async function askHelpDeskLibrarian(
  question: string
): Promise<ApiActionResult<HelpDeskAskResponse>> {
  return postJsonWithStatus<HelpDeskAskResponse>('/api/help/ask', { question });
}

export async function addNotebookPointOnServer(
  bookId: string,
  params: {
    text: string;
    page?: number;
    category: SavedNoteCategory;
    pinned?: boolean;
    autoSaveBook?: boolean;
  }
): Promise<
  ApiActionResult<{
    point: SavedBookNotePoint;
    savedNotebooks: Record<string, SavedBookNotePoint[]>;
    myShelf: string[];
  }>
> {
  return requestJsonWithStatus<{
    point: SavedBookNotePoint;
    savedNotebooks: Record<string, SavedBookNotePoint[]>;
    myShelf: string[];
  }>(`/api/notebook/${encodeURIComponent(bookId)}/points`, 'POST', params);
}

export async function updateNotebookPointOnServer(
  bookId: string,
  pointId: string,
  patch: Partial<Pick<SavedBookNotePoint, 'text' | 'page' | 'category' | 'pinned'>>
): Promise<ApiActionResult<{ savedNotebooks: Record<string, SavedBookNotePoint[]> }>> {
  return requestJsonWithStatus<{ savedNotebooks: Record<string, SavedBookNotePoint[]> }>(
    `/api/notebook/${encodeURIComponent(bookId)}/points/${encodeURIComponent(pointId)}`,
    'PATCH',
    patch
  );
}

export async function deleteNotebookPointOnServer(
  bookId: string,
  pointId: string
): Promise<ApiActionResult<{ savedNotebooks: Record<string, SavedBookNotePoint[]> }>> {
  return requestJsonWithStatus<{ savedNotebooks: Record<string, SavedBookNotePoint[]> }>(
    `/api/notebook/${encodeURIComponent(bookId)}/points/${encodeURIComponent(pointId)}`,
    'DELETE'
  );
}
