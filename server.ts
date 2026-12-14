import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  ALL_BOOKS,
  type Book,
  getBookChapters,
  getSectionForRack,
  RACKS,
  SECTIONS,
} from './src/data/libraryCatalog.ts';
import { getBookPublicationBrief } from './src/data/bookPublicationData.ts';

import type {
  HelpTicket,
  HelpTicketCategory,
  HelpTicketPriority,
  HelpTicketStatus,
  SavedBookNotePoint,
  SavedNoteCategory,
} from './src/utils/storage.ts';

export interface QuizStats {
  completed: number;
  totalCorrect: number;
  totalAnswered: number;
  bestAccuracy: number;
  streak: number;
}

interface LibraryPersistedState {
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

const DEFAULT_QUIZ_STATS: QuizStats = {
  completed: 0,
  totalCorrect: 0,
  totalAnswered: 0,
  bestAccuracy: 0,
  streak: 0,
};

const DEFAULT_STATE: LibraryPersistedState = {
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

const BOOK_MAP = new Map<string, Book>(ALL_BOOKS.map((b) => [b.id, b]));
const RACK_MAP = new Map(RACKS.map((r) => [r.id, r]));
const RACK_IDS = new Set(RACKS.map((r) => r.id));
const GEMINI_MODEL = 'gemini-4-hydrogen';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STATE_FILE = path.resolve(DATA_DIR, 'library-state.json');
const EXTERNAL_CACHE_FILE = path.resolve(DATA_DIR, 'external-cache.json');
const AI_PAGE_CACHE_FILE = path.resolve(DATA_DIR, 'ai-page-cache.json');

if (
  !STATE_FILE.startsWith(DATA_DIR + path.sep) ||
  !EXTERNAL_CACHE_FILE.startsWith(DATA_DIR + path.sep) ||
  !AI_PAGE_CACHE_FILE.startsWith(DATA_DIR + path.sep)
) {
  throw new Error('Invalid data file path configuration');
}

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

let inMemoryAiPageCache: Record<string, AiBookPageData> = {};

function readAiPageCache(): Record<string, AiBookPageData> {
  try {
    ensureDataDir();
    if (!fs.existsSync(AI_PAGE_CACHE_FILE)) return inMemoryAiPageCache;
    const parsed = JSON.parse(fs.readFileSync(AI_PAGE_CACHE_FILE, 'utf8'));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      inMemoryAiPageCache = parsed as Record<string, AiBookPageData>;
    }
  } catch {
    // keep in-memory cache
  }
  return inMemoryAiPageCache;
}

function writeAiPageCache(cache: Record<string, AiBookPageData>): void {
  inMemoryAiPageCache = cache;
  try {
    ensureDataDir();
    const tmpFile = path.resolve(DATA_DIR, `ai-page-cache.${process.pid}.tmp`);
    if (tmpFile.startsWith(DATA_DIR + path.sep)) {
      fs.writeFileSync(tmpFile, JSON.stringify(cache, null, 2), 'utf8');
      fs.renameSync(tmpFile, AI_PAGE_CACHE_FILE);
    }
  } catch {
    // ignore read-only disk environments
  }
}

function readExternalCache(): Record<string, ExternalBookInfo> {
  try {
    ensureDataDir();
    if (!fs.existsSync(EXTERNAL_CACHE_FILE)) return {};
    const parsed = JSON.parse(fs.readFileSync(EXTERNAL_CACHE_FILE, 'utf8'));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, ExternalBookInfo>)
      : {};
  } catch {
    return {};
  }
}

function writeExternalCache(cache: Record<string, ExternalBookInfo>): void {
  ensureDataDir();
  const tmpFile = path.resolve(DATA_DIR, `external-cache.${process.pid}.tmp`);
  if (!tmpFile.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temp cache file path');
  }
  fs.writeFileSync(tmpFile, JSON.stringify(cache, null, 2), 'utf8');
  fs.renameSync(tmpFile, EXTERNAL_CACHE_FILE);
}

function sanitizeSafeHttpsUrl(raw: unknown, allowedPrefix: string): string | null {
  if (typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' && parsed.href.startsWith(allowedPrefix)) {
      return parsed.href;
    }
  } catch {
    return null;
  }
  return null;
}

async function fetchOpenLibraryMetadata(book: Book): Promise<{
  firstPublishYear: number | null;
  publishers: string[];
  subjects: string[];
  firstSentence: string | null;
  isbn: string | null;
  openLibraryUrl: string | null;
}> {
  const empty = {
    firstPublishYear: null,
    publishers: [],
    subjects: [],
    firstSentence: null,
    isbn: null,
    openLibraryUrl: null,
  };
  try {
    const cleanTitle = book.title.replace(/, Vol\. \d+$/i, '');
    const params = new URLSearchParams({
      title: cleanTitle,
      author: book.author.split('&')[0].trim(),
      limit: '1',
      fields: 'title,first_publish_year,publisher,subject,isbn,key,first_sentence',
    });
    const res = await fetch(`https://openlibrary.org/search.json?${params.toString()}`, {
      signal: AbortSignal.timeout(4000),
      headers: { Accept: 'application/json', 'User-Agent': 'GenzLibraryConservatory/1.0' },
    });
    if (!res.ok) return empty;
    const data = (await res.json()) as {
      docs?: Array<{
        first_publish_year?: number;
        publisher?: string[];
        subject?: string[];
        isbn?: string[];
        key?: string;
        first_sentence?: string[] | string;
      }>;
    };
    const doc = data.docs?.[0];
    if (!doc) return empty;

    const firstSentenceRaw = Array.isArray(doc.first_sentence)
      ? doc.first_sentence[0]
      : doc.first_sentence;
    const olUrl =
      typeof doc.key === 'string' && doc.key.startsWith('/works/')
        ? sanitizeSafeHttpsUrl(`https://openlibrary.org${doc.key}`, 'https://openlibrary.org/')
        : null;

    return {
      firstPublishYear: typeof doc.first_publish_year === 'number' ? doc.first_publish_year : null,
      publishers: Array.isArray(doc.publisher) ? doc.publisher.slice(0, 3) : [],
      subjects: Array.isArray(doc.subject) ? doc.subject.slice(0, 6) : [],
      firstSentence: typeof firstSentenceRaw === 'string' ? firstSentenceRaw.slice(0, 320) : null,
      isbn: Array.isArray(doc.isbn) && typeof doc.isbn[0] === 'string' ? doc.isbn[0] : null,
      openLibraryUrl: olUrl,
    };
  } catch {
    return empty;
  }
}

function extractPrimaryAuthorName(author: string): string {
  const cleaned = author.replace(/\s*\(Tr\.\)\s*/gi, '').trim();
  const first = cleaned.split(/&|,/)[0].trim();
  return first || cleaned;
}

function isRelevantBookWiki(
  title: string | undefined,
  extract: string,
  description: string | undefined,
  book: Book
): boolean {
  const cleanTitle = book.title.replace(/, Vol\. \d+$/i, '').trim().toLowerCase();
  const wikiTitle = (title || '').trim().toLowerCase();
  const desc = (description || '').toLowerCase();
  const lowerExtract = extract.toLowerCase();
  const primaryAuthor = extractPrimaryAuthorName(book.author).toLowerCase();
  const surname = primaryAuthor.split(/\s+/).pop() || primaryAuthor;

  // Reject biography articles (e.g. author's Wikipedia page returned by title+author search)
  const bioDescMarkers = [
    'mathematician',
    'physicist',
    'scientist',
    'novelist',
    'writer',
    'poet',
    'author',
    'engineer',
    'professor',
    'philosopher',
    'historian',
    'economist',
    'physician',
    'architect',
    'cartoonist',
    'mangaka',
  ];
  const looksLikePersonBio =
    (wikiTitle === primaryAuthor ||
      (surname.length >= 3 && wikiTitle.includes(surname) && !wikiTitle.includes(cleanTitle))) ||
    (bioDescMarkers.some((role) =>
      new RegExp(
        `\\b(american|british|english|indian|french|german|japanese|russian|italian|greek|spanish|chinese)?\\s*${role}\\b`
      ).test(desc)
    ) &&
      !desc.includes('book') &&
      !desc.includes('novel'));

  if (looksLikePersonBio) {
    return false;
  }

  // Single-word titles (e.g. "Calculus", "Foundation") must match the exact title or parenthetical disambiguation,
  // avoiding false positives on another book by the same author (e.g. "Calculus on Manifolds").
  const titleWords = cleanTitle.split(/\s+/).filter(Boolean);
  if (
    titleWords.length === 1 &&
    wikiTitle !== cleanTitle &&
    !wikiTitle.startsWith(`${cleanTitle} (`) &&
    wikiTitle !== `the ${cleanTitle}`
  ) {
    return false;
  }

  const combined = `${desc} ${lowerExtract}`;
  const bookMarkers = [
    'is a book',
    'is a novel',
    'is a textbook',
    'is a manga',
    'is a comic',
    'is a graphic novel',
    'is a non-fiction',
    'is a memoir',
    'is a poem',
    'is an epic poem',
    'is a treatise',
    'is a reference work',
    'is a manual',
    'is a collection',
    'written by',
    'published in',
    'first published',
    'authored by',
  ];
  if (bookMarkers.some((marker) => combined.includes(marker))) {
    return true;
  }

  return (
    surname.length >= 3 &&
    combined.includes(surname) &&
    (wikiTitle.includes(cleanTitle.split(':')[0]) || desc.includes('book') || desc.includes('novel'))
  );
}

function extractPublishedYearFromText(text: string | null): number | null {
  if (!text) return null;
  const match = text.match(
    /(?:first\s+published|published|written|released|printed)\s+(?:in\s+)?(\d{3,4})/i
  );
  if (match) {
    const yr = Number(match[1]);
    if (yr >= 500 && yr <= 2026) return yr;
  }
  return null;
}

async function fetchWikipediaSections(pageTitle: string): Promise<string[]> {
  try {
    const params = new URLSearchParams({
      action: 'query',
      prop: 'extracts',
      explaintext: '1',
      exchars: '5600',
      titles: pageTitle,
      redirects: '1',
      format: 'json',
    });
    const res = await fetch(`https://en.wikipedia.org/w/api.php?${params.toString()}`, {
      signal: AbortSignal.timeout(4000),
      headers: { Accept: 'application/json', 'User-Agent': 'GenzLibraryConservatory/1.0' },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as {
      query?: { pages?: Record<string, { extract?: string }> };
    };
    const pagesObj = data.query?.pages;
    if (!pagesObj) return [];
    const firstPage = Object.values(pagesObj)[0];
    const extract = firstPage?.extract;
    if (typeof extract !== 'string' || !extract.trim()) return [];

    return extract
      .split(/\n{2,}/)
      .map((chunk) => chunk.replace(/^=+\s*.*?\s*=+\s*/gm, '').trim())
      .filter((chunk) => chunk.length >= 90)
      .slice(0, 14)
      .map((chunk) => chunk.slice(0, 480));
  } catch {
    return [];
  }
}

async function fetchWikipediaSummary(book: Book): Promise<{
  summary: string | null;
  sections: string[];
  wikipediaUrl: string | null;
}> {
  const cleanTitle = book.title.replace(/, Vol\. \d+$/i, '').trim();
  const primaryAuthor = extractPrimaryAuthorName(book.author);

  const trySummary = async (pageTitle: string, validateRelevance: boolean) => {
    const slug = encodeURIComponent(pageTitle.replace(/\s+/g, '_'));
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`, {
      signal: AbortSignal.timeout(4000),
      headers: { Accept: 'application/json', 'User-Agent': 'GenzLibraryConservatory/1.0' },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      type?: string;
      title?: string;
      description?: string;
      extract?: string;
      content_urls?: { desktop?: { page?: string } };
    };
    if (!json.extract || json.type === 'disambiguation') return null;
    if (validateRelevance && !isRelevantBookWiki(json.title, json.extract, json.description, book)) {
      return null;
    }
    const sections = await fetchWikipediaSections(json.title || pageTitle);
    return {
      summary: json.extract.slice(0, 650),
      sections,
      wikipediaUrl: sanitizeSafeHttpsUrl(
        json.content_urls?.desktop?.page,
        'https://en.wikipedia.org/'
      ),
    };
  };

  try {
    // Prefer direct summary only if it genuinely describes the book/author
    const direct = await trySummary(cleanTitle, true);
    if (direct) return direct;

    // Targeted Wikipedia search by book title + author
    const searchQueries = [
      `"${cleanTitle}" "${primaryAuthor}"`,
      `${cleanTitle} book ${primaryAuthor}`,
    ];
    for (const srsearch of searchQueries) {
      const searchParams = new URLSearchParams({
        action: 'query',
        list: 'search',
        srsearch,
        srlimit: '3',
        format: 'json',
      });
      const searchRes = await fetch(
        `https://en.wikipedia.org/w/api.php?${searchParams.toString()}`,
        {
          signal: AbortSignal.timeout(4000),
          headers: { Accept: 'application/json', 'User-Agent': 'GenzLibraryConservatory/1.0' },
        }
      );
      if (!searchRes.ok) continue;
      const searchData = (await searchRes.json()) as {
        query?: { search?: Array<{ title?: string }> };
      };
      const hits = searchData.query?.search || [];
      for (const hit of hits) {
        if (!hit.title) continue;
        const resolved = await trySummary(hit.title, true);
        if (resolved) return resolved;
      }
    }
    return { summary: null, sections: [], wikipediaUrl: null };
  } catch {
    return { summary: null, sections: [], wikipediaUrl: null };
  }
}

async function fetchWikipediaAuthorSummary(author: string): Promise<{
  authorBio: string | null;
  authorWikipediaUrl: string | null;
}> {
  const primary = extractPrimaryAuthorName(author);
  if (!primary || primary.length < 3) {
    return { authorBio: null, authorWikipediaUrl: null };
  }

  const tryAuthor = async (pageTitle: string) => {
    const slug = encodeURIComponent(pageTitle.replace(/\s+/g, '_'));
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`, {
      signal: AbortSignal.timeout(3500),
      headers: { Accept: 'application/json', 'User-Agent': 'GenzLibraryConservatory/1.0' },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      type?: string;
      extract?: string;
      content_urls?: { desktop?: { page?: string } };
    };
    if (!json.extract || json.type === 'disambiguation') return null;
    return {
      authorBio: json.extract.slice(0, 380),
      authorWikipediaUrl: sanitizeSafeHttpsUrl(
        json.content_urls?.desktop?.page,
        'https://en.wikipedia.org/'
      ),
    };
  };

  try {
    const direct = await tryAuthor(primary);
    if (direct) return direct;

    const searchParams = new URLSearchParams({
      action: 'query',
      list: 'search',
      srsearch: `${primary} author`,
      srlimit: '1',
      format: 'json',
    });
    const searchRes = await fetch(
      `https://en.wikipedia.org/w/api.php?${searchParams.toString()}`,
      {
        signal: AbortSignal.timeout(3500),
        headers: { Accept: 'application/json', 'User-Agent': 'GenzLibraryConservatory/1.0' },
      }
    );
    if (!searchRes.ok) return { authorBio: null, authorWikipediaUrl: null };
    const searchData = (await searchRes.json()) as {
      query?: { search?: Array<{ title?: string }> };
    };
    const matched = searchData.query?.search?.[0]?.title;
    if (!matched) return { authorBio: null, authorWikipediaUrl: null };

    const expectedTokens = primary
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
    const matchedLower = matched.toLowerCase().replace(/[^a-z\s]/g, ' ');
    const matchedTokens = matchedLower.split(/\s+/).filter(Boolean);
    const surname = expectedTokens[expectedTokens.length - 1] || '';
    const firstToken = expectedTokens[0] || '';
    const surnameMatches = surname.length >= 3 && matchedTokens.includes(surname);
    const firstMatches =
      firstToken.length === 1
        ? matchedTokens[0]?.startsWith(firstToken)
        : matchedTokens.some((t) => t === firstToken || (t.length === 1 && firstToken.startsWith(t)));

    if (!surnameMatches || !firstMatches) {
      return { authorBio: null, authorWikipediaUrl: null };
    }

    return (await tryAuthor(matched)) || { authorBio: null, authorWikipediaUrl: null };
  } catch {
    return { authorBio: null, authorWikipediaUrl: null };
  }
}

async function collectExternalBookInfo(book: Book): Promise<ExternalBookInfo> {
  const cache = readExternalCache();
  const cached = cache[book.id];
  if (cached && cached.schemaVersion === 5 && Array.isArray(cached.sections)) {
    return cached;
  }

  const brief = getBookPublicationBrief(book);
  const [ol, wiki, authorWiki] = await Promise.all([
    fetchOpenLibraryMetadata(book),
    fetchWikipediaSummary(book),
    fetchWikipediaAuthorSummary(book.author),
  ]);

  const hasExternal = Boolean(
    wiki.summary || authorWiki.authorBio || ol.firstPublishYear || ol.subjects.length > 0
  );
  const sources: string[] = [];
  if (wiki.summary || authorWiki.authorBio) sources.push('Wikipedia');
  if (ol.firstPublishYear || ol.subjects.length > 0 || ol.publishers.length > 0) {
    sources.push('Open Library');
  }

  const wikiYear = extractPublishedYearFromText(wiki.summary);
  const resolvedYearNum = ol.firstPublishYear || wikiYear || null;
  const publishedYear = brief.publishedYear || (resolvedYearNum ? String(resolvedYearNum) : 'Classic Edition');

  const publishers =
    ol.publishers.length > 0
      ? ol.publishers
      : brief.publisher
        ? [brief.publisher]
        : [];

  const aboutBook = wiki.summary || brief.aboutBook;
  const authorBio = authorWiki.authorBio || brief.authorNote;

  const info: ExternalBookInfo = {
    schemaVersion: 5,
    bookId: book.id,
    source: hasExternal ? sources.join(' & ') : 'Conservatory Reference Archive',
    aboutBook,
    publishedYear,
    authorName: book.author,
    authorBio,
    summary: aboutBook,
    sections: wiki.sections,
    firstPublishYear: resolvedYearNum,
    publishers,
    subjects:
      ol.subjects.length > 0
        ? ol.subjects
        : [book.rackName, book.wing, `${book.pages}-page edition`],
    firstSentence: ol.firstSentence,
    isbn: ol.isbn,
    wikipediaUrl: wiki.wikipediaUrl,
    authorWikipediaUrl: authorWiki.authorWikipediaUrl,
    openLibraryUrl: ol.openLibraryUrl,
    fetchedAt: new Date().toISOString(),
  };

  if (hasExternal) {
    cache[book.id] = info;
    try {
      writeExternalCache(cache);
    } catch {
      // ignore non-fatal cache write errors
    }
  }

  return info;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

let inMemoryState: LibraryPersistedState = { ...DEFAULT_STATE };

function sanitizeState(raw: unknown): LibraryPersistedState {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Partial<LibraryPersistedState>;

  const myShelf = Array.isArray(input.myShelf)
    ? Array.from(new Set(input.myShelf.filter((id): id is string => typeof id === 'string' && BOOK_MAP.has(id))))
    : [...DEFAULT_STATE.myShelf];

  const bookmarks: Record<string, number> = {};
  if (input.bookmarks && typeof input.bookmarks === 'object' && !Array.isArray(input.bookmarks)) {
    for (const [bookId, pageVal] of Object.entries(input.bookmarks)) {
      const book = BOOK_MAP.get(bookId);
      if (book && typeof pageVal === 'number' && Number.isFinite(pageVal)) {
        bookmarks[bookId] = Math.max(1, Math.min(book.pages, Math.floor(pageVal)));
      }
    }
  } else {
    Object.assign(bookmarks, DEFAULT_STATE.bookmarks);
  }

  const notes: Record<string, string> = {};
  if (input.notes && typeof input.notes === 'object' && !Array.isArray(input.notes)) {
    for (const [bookId, noteVal] of Object.entries(input.notes)) {
      if (BOOK_MAP.has(bookId) && typeof noteVal === 'string') {
        notes[bookId] = noteVal.slice(0, 8000);
      }
    }
  } else {
    Object.assign(notes, DEFAULT_STATE.notes);
  }

  const savedNotebooks: Record<string, SavedBookNotePoint[]> = {};
  if (input.savedNotebooks && typeof input.savedNotebooks === 'object' && !Array.isArray(input.savedNotebooks)) {
    for (const [bookId, rawPoints] of Object.entries(input.savedNotebooks)) {
      const book = BOOK_MAP.get(bookId);
      if (!book || !Array.isArray(rawPoints)) continue;
      const cleaned = rawPoints
        .filter((item): item is SavedBookNotePoint => {
          if (!item || typeof item !== 'object') return false;
          const pt = item as Partial<SavedBookNotePoint>;
          return typeof pt.id === 'string' && typeof pt.text === 'string' && pt.text.trim().length > 0;
        })
        .slice(0, 100)
        .map((item) => ({
          id: item.id.trim().slice(0, 64),
          text: item.text.trim().slice(0, 1000),
          page:
            typeof item.page === 'number' && Number.isFinite(item.page) && item.page >= 1
              ? Math.min(book.pages, Math.floor(item.page))
              : undefined,
          category: VALID_NOTE_CATEGORIES.has(item.category) ? item.category : 'key-point',
          pinned: Boolean(item.pinned),
          createdAt:
            typeof item.createdAt === 'string' && item.createdAt.trim()
              ? item.createdAt.trim().slice(0, 40)
              : new Date().toISOString(),
        }));
      if (cleaned.length > 0) {
        savedNotebooks[bookId] = cleaned;
      }
    }
  } else {
    Object.assign(savedNotebooks, DEFAULT_STATE.savedNotebooks);
  }

  const progress: Record<string, number> = {};
  if (input.progress && typeof input.progress === 'object' && !Array.isArray(input.progress)) {
    for (const [bookId, pageVal] of Object.entries(input.progress)) {
      const book = BOOK_MAP.get(bookId);
      if (book && typeof pageVal === 'number' && Number.isFinite(pageVal)) {
        progress[bookId] = Math.max(1, Math.min(book.pages, Math.floor(pageVal)));
      }
    }
  }

  const readerFontPx =
    typeof input.readerFontPx === 'number' && Number.isFinite(input.readerFontPx)
      ? Math.max(12, Math.min(24, Math.round(input.readerFontPx)))
      : DEFAULT_STATE.readerFontPx;

  const readerZoom =
    typeof input.readerZoom === 'number' && Number.isFinite(input.readerZoom)
      ? Math.max(70, Math.min(160, Math.round(input.readerZoom)))
      : DEFAULT_STATE.readerZoom;

  const lastReadBookId =
    typeof input.lastReadBookId === 'string' && BOOK_MAP.has(input.lastReadBookId)
      ? input.lastReadBookId
      : DEFAULT_STATE.lastReadBookId;

  const rawQuizStats =
    input.quizStats && typeof input.quizStats === 'object' && !Array.isArray(input.quizStats)
      ? (input.quizStats as Partial<QuizStats>)
      : {};
  const clampNonNeg = (val: unknown, max = 1_000_000) =>
    typeof val === 'number' && Number.isFinite(val) ? Math.max(0, Math.min(max, Math.floor(val))) : 0;

  const totalAnswered = clampNonNeg(rawQuizStats.totalAnswered);
  const totalCorrect = Math.min(totalAnswered, clampNonNeg(rawQuizStats.totalCorrect));
  const quizStats: QuizStats = {
    completed: clampNonNeg(rawQuizStats.completed),
    totalCorrect,
    totalAnswered,
    bestAccuracy: clampNonNeg(rawQuizStats.bestAccuracy, 100),
    streak: clampNonNeg(rawQuizStats.streak),
  };

  const helpTickets: HelpTicket[] = Array.isArray(input.helpTickets)
    ? input.helpTickets
        .filter((t): t is HelpTicket => {
          if (!t || typeof t !== 'object') return false;
          const cat = (t as HelpTicket).category;
          return (
            typeof t.id === 'string' &&
            t.id.trim().length > 0 &&
            typeof t.subject === 'string' &&
            t.subject.trim().length > 0 &&
            typeof t.details === 'string' &&
            t.details.trim().length > 0 &&
            VALID_HELP_CATEGORIES.has(cat)
          );
        })
        .slice(0, 60)
        .map((t) => ({
          id: t.id.trim().slice(0, 60),
          category: t.category,
          subject: t.subject.trim().slice(0, 140),
          details: t.details.trim().slice(0, 1500),
          priority: (t.priority === 'urgent' ? 'urgent' : 'normal') as HelpTicketPriority,
          status: (t.status === 'resolved' ? 'resolved' : 'open') as HelpTicketStatus,
          createdAt:
            typeof t.createdAt === 'string' && t.createdAt.trim()
              ? t.createdAt.trim().slice(0, 40)
              : new Date().toISOString(),
          relatedBookTitle:
            typeof t.relatedBookTitle === 'string' && t.relatedBookTitle.trim()
              ? t.relatedBookTitle.trim().slice(0, 140)
              : undefined,
        }))
    : [];

  return {
    myShelf,
    bookmarks,
    notes,
    savedNotebooks,
    progress,
    readerFontPx,
    readerZoom,
    lastReadBookId,
    quizStats,
    helpTickets,
  };
}

function readServerState(): LibraryPersistedState {
  try {
    ensureDataDir();
    if (!fs.existsSync(STATE_FILE)) {
      return writeServerState(inMemoryState);
    }
    const text = fs.readFileSync(STATE_FILE, 'utf8');
    inMemoryState = sanitizeState(JSON.parse(text));
    return inMemoryState;
  } catch {
    return { ...inMemoryState };
  }
}

function writeServerState(nextState: LibraryPersistedState): LibraryPersistedState {
  const clean = sanitizeState(nextState);
  inMemoryState = clean;
  try {
    ensureDataDir();
    const tmpFile = path.resolve(DATA_DIR, `library-state.${process.pid}.tmp`);
    if (tmpFile.startsWith(DATA_DIR + path.sep)) {
      fs.writeFileSync(tmpFile, JSON.stringify(clean, null, 2), 'utf8');
      fs.renameSync(tmpFile, STATE_FILE);
    }
  } catch {
    // Keep in-memory state if disk storage is read-only or unavailable
  }
  return clean;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '128kb' }));

  // Ensure initial state file exists
  readServerState();

  // API: Health & Catalog Summary
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: 'Gen-z Library Conservatory API',
      totalRacks: RACKS.length,
      totalBooks: ALL_BOOKS.length,
      totalSections: SECTIONS.length,
    });
  });

  // API: Racks & Sections
  app.get('/api/racks', (req: Request, res: Response) => {
    const wing = typeof req.query.wing === 'string' ? req.query.wing.trim().toLowerCase() : '';
    const sectionId =
      typeof req.query.section === 'string' ? req.query.section.trim().toLowerCase() : '';

    let racks = RACKS;
    if (sectionId) {
      const sec = SECTIONS.find((s) => s.id === sectionId);
      racks = sec ? racks.filter((r) => sec.rackIds.includes(r.id)) : [];
    }
    if (wing) {
      racks = racks.filter((r) => r.wing.toLowerCase() === wing);
    }

    res.json({
      sections: SECTIONS,
      racks,
      totalRacks: racks.length,
    });
  });

  // API: Search & Filter Books
  app.get('/api/books', (req: Request, res: Response) => {
    const rawQuery = typeof req.query.q === 'string' ? req.query.q.slice(0, 120) : '';
    const q = rawQuery.trim().toLowerCase();
    const rackId = typeof req.query.rackId === 'string' ? req.query.rackId.trim() : '';

    if (rackId && !RACK_IDS.has(rackId)) {
      res.status(400).json({ error: 'Unknown rackId' });
      return;
    }

    const books = ALL_BOOKS.filter((b) => {
      if (rackId && b.rackId !== rackId) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.rackName.toLowerCase().includes(q) ||
        `rack ${b.rackCode}`.toLowerCase().includes(q)
      );
    });

    res.json({
      total: books.length,
      books,
    });
  });

  // API: External Metadata Collector (Wikipedia + Open Library)
  app.get('/api/books/:id/enrich', async (req: Request, res: Response) => {
    const book = BOOK_MAP.get(String(req.params.id));
    if (!book) {
      res.status(404).json({ error: 'Volume not found' });
      return;
    }
    const externalInfo = await collectExternalBookInfo(book);
    res.json(externalInfo);
  });

  // API: Single Book Details + Chapters + External Data
  app.get('/api/books/:id', async (req: Request, res: Response) => {
    const book = BOOK_MAP.get(String(req.params.id));
    if (!book) {
      res.status(404).json({ error: 'Volume not found' });
      return;
    }
    const externalInfo = await collectExternalBookInfo(book);
    res.json({
      book,
      chapters: getBookChapters(book),
      section: getSectionForRack(book.rackId),
      externalInfo,
    });
  });

  // API: Spread Metadata for Animated Page Reader
  app.get('/api/books/:id/spread', async (req: Request, res: Response) => {
    const book = BOOK_MAP.get(String(req.params.id));
    if (!book) {
      res.status(404).json({ error: 'Volume not found' });
      return;
    }
    const rawPage = Number(req.query.page ?? 1);
    const clamped = Number.isFinite(rawPage)
      ? Math.max(1, Math.min(book.pages, Math.floor(rawPage)))
      : 1;
    const leftPage = clamped % 2 === 0 ? clamped - 1 : clamped;
    const rightPage = leftPage + 1 <= book.pages ? leftPage + 1 : null;
    const chapters = getBookChapters(book);
    const currentChapter =
      chapters.find((c) => leftPage >= c.page && leftPage <= c.endPage) || chapters[0];
    const externalInfo = await collectExternalBookInfo(book);

    res.json({
      book,
      leftPage,
      rightPage,
      currentChapter,
      chapters,
      externalInfo,
    });
  });

  // API: Get Persisted Library Session
  app.get('/api/session', (_req: Request, res: Response) => {
    res.json(readServerState());
  });

  // API: Update Reader Preferences / Last Read Book
  app.put('/api/session', (req: Request, res: Response) => {
    const current = readServerState();
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;

    const updated = writeServerState({
      ...current,
      readerFontPx:
        typeof body.readerFontPx === 'number' ? body.readerFontPx : current.readerFontPx,
      readerZoom: typeof body.readerZoom === 'number' ? body.readerZoom : current.readerZoom,
      lastReadBookId:
        typeof body.lastReadBookId === 'string' && BOOK_MAP.has(body.lastReadBookId)
          ? body.lastReadBookId
          : current.lastReadBookId,
    });

    res.json(updated);
  });

  // API: Toggle Book on My Shelf
  app.post('/api/shelf/toggle', (req: Request, res: Response) => {
    const bookId = typeof req.body?.bookId === 'string' ? req.body.bookId : '';
    if (!BOOK_MAP.has(bookId)) {
      res.status(404).json({ error: 'Volume not found' });
      return;
    }
    const current = readServerState();
    const exists = current.myShelf.includes(bookId);
    const nextShelf = exists
      ? current.myShelf.filter((id) => id !== bookId)
      : [...current.myShelf, bookId];

    const updated = writeServerState({ ...current, myShelf: nextShelf });
    res.json({ saved: !exists, myShelf: updated.myShelf });
  });

  // API: Toggle Bookmark on Page
  app.post('/api/bookmarks/toggle', (req: Request, res: Response) => {
    const bookId = typeof req.body?.bookId === 'string' ? req.body.bookId : '';
    const book = BOOK_MAP.get(bookId);
    if (!book) {
      res.status(404).json({ error: 'Volume not found' });
      return;
    }
    const rawPage = Number(req.body?.page ?? 1);
    const page = Number.isFinite(rawPage)
      ? Math.max(1, Math.min(book.pages, Math.floor(rawPage)))
      : 1;

    const current = readServerState();
    const nextBookmarks = { ...current.bookmarks };
    let bookmarked = false;
    if (nextBookmarks[bookId] === page) {
      delete nextBookmarks[bookId];
    } else {
      nextBookmarks[bookId] = page;
      bookmarked = true;
    }

    const updated = writeServerState({ ...current, bookmarks: nextBookmarks });
    res.json({ bookmarked, bookmarks: updated.bookmarks });
  });

  // API: Remove Bookmark
  app.delete('/api/bookmarks/:bookId', (req: Request, res: Response) => {
    const bookId = String(req.params.bookId);
    if (!BOOK_MAP.has(bookId)) {
      res.status(404).json({ error: 'Volume not found' });
      return;
    }
    const current = readServerState();
    const nextBookmarks = { ...current.bookmarks };
    delete nextBookmarks[bookId];
    const updated = writeServerState({ ...current, bookmarks: nextBookmarks });
    res.json({ bookmarks: updated.bookmarks });
  });

  // API: Update Margin Note / Summary Pad for Book
  app.put('/api/notes/:bookId', (req: Request, res: Response) => {
    const bookId = String(req.params.bookId);
    if (!BOOK_MAP.has(bookId)) {
      res.status(404).json({ error: 'Volume not found' });
      return;
    }
    const note = typeof req.body?.note === 'string' ? req.body.note.slice(0, 8000) : '';
    const current = readServerState();
    const nextNotes = { ...current.notes, [bookId]: note };
    const updated = writeServerState({ ...current, notes: nextNotes });
    res.json({ notes: updated.notes });
  });

  // API: Add Important Point to a Saved Book's Separate Notebook
  app.post('/api/notebook/:bookId/points', (req: Request, res: Response) => {
    const bookId = String(req.params.bookId);
    const book = BOOK_MAP.get(bookId);
    if (!book) {
      res.status(404).json({ error: 'Volume not found' });
      return;
    }

    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!rawText) {
      res.status(400).json({ error: 'Enter an important point to save in the notebook.' });
      return;
    }

    const rawCategory = req.body?.category as SavedNoteCategory;
    const category: SavedNoteCategory = VALID_NOTE_CATEGORIES.has(rawCategory)
      ? rawCategory
      : 'key-point';
    const rawPage = Number(req.body?.page);
    const page =
      Number.isFinite(rawPage) && rawPage >= 1
        ? Math.min(book.pages, Math.floor(rawPage))
        : undefined;

    const point: SavedBookNotePoint = {
      id: `nb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: rawText.slice(0, 1000),
      page,
      category,
      pinned: Boolean(req.body?.pinned),
      createdAt: new Date().toISOString(),
    };

    const current = readServerState();
    const existingList = current.savedNotebooks[bookId] || [];
    const nextNotebooks = {
      ...current.savedNotebooks,
      [bookId]: [point, ...existingList].slice(0, 100),
    };

    const nextShelf =
      req.body?.autoSaveBook !== false && !current.myShelf.includes(bookId)
        ? [...current.myShelf, bookId]
        : current.myShelf;

    const updated = writeServerState({
      ...current,
      myShelf: nextShelf,
      savedNotebooks: nextNotebooks,
    });

    res.status(201).json({
      point,
      savedNotebooks: updated.savedNotebooks,
      myShelf: updated.myShelf,
    });
  });

  // API: Update or Pin/Unpin a Notebook Point
  app.patch('/api/notebook/:bookId/points/:pointId', (req: Request, res: Response) => {
    const bookId = String(req.params.bookId);
    const pointId = String(req.params.pointId);
    const book = BOOK_MAP.get(bookId);
    if (!book) {
      res.status(404).json({ error: 'Volume not found' });
      return;
    }

    const current = readServerState();
    const list = current.savedNotebooks[bookId] || [];
    const targetIdx = list.findIndex((p) => p.id === pointId);
    if (targetIdx === -1) {
      res.status(404).json({ error: 'Notebook point not found' });
      return;
    }

    const prev = list[targetIdx];
    const nextText =
      typeof req.body?.text === 'string' && req.body.text.trim()
        ? req.body.text.trim().slice(0, 1000)
        : prev.text;
    const rawCat = req.body?.category as SavedNoteCategory;
    const nextCat = VALID_NOTE_CATEGORIES.has(rawCat) ? rawCat : prev.category;
    const nextPinned = typeof req.body?.pinned === 'boolean' ? req.body.pinned : prev.pinned;
    let nextPage = prev.page;
    if (req.body?.page === null) {
      nextPage = undefined;
    } else if (req.body?.page !== undefined) {
      const num = Number(req.body.page);
      if (Number.isFinite(num) && num >= 1) {
        nextPage = Math.min(book.pages, Math.floor(num));
      }
    }

    const nextList = [...list];
    nextList[targetIdx] = {
      ...prev,
      text: nextText,
      category: nextCat,
      pinned: nextPinned,
      page: nextPage,
    };

    const updated = writeServerState({
      ...current,
      savedNotebooks: {
        ...current.savedNotebooks,
        [bookId]: nextList,
      },
    });
    res.json({ savedNotebooks: updated.savedNotebooks });
  });

  // API: Delete a Notebook Point
  app.delete('/api/notebook/:bookId/points/:pointId', (req: Request, res: Response) => {
    const bookId = String(req.params.bookId);
    const pointId = String(req.params.pointId);
    if (!BOOK_MAP.has(bookId)) {
      res.status(404).json({ error: 'Volume not found' });
      return;
    }

    const current = readServerState();
    const list = current.savedNotebooks[bookId] || [];
    const nextList = list.filter((p) => p.id !== pointId);
    const nextNotebooks = { ...current.savedNotebooks };
    if (nextList.length > 0) {
      nextNotebooks[bookId] = nextList;
    } else {
      delete nextNotebooks[bookId];
    }

    const updated = writeServerState({
      ...current,
      savedNotebooks: nextNotebooks,
    });
    res.json({ savedNotebooks: updated.savedNotebooks });
  });

  // API: Record Reading Progress
  app.post('/api/progress', (req: Request, res: Response) => {
    const bookId = typeof req.body?.bookId === 'string' ? req.body.bookId : '';
    const book = BOOK_MAP.get(bookId);
    if (!book) {
      res.status(404).json({ error: 'Volume not found' });
      return;
    }
    const rawPage = Number(req.body?.page ?? 1);
    const page = Number.isFinite(rawPage)
      ? Math.max(1, Math.min(book.pages, Math.floor(rawPage)))
      : 1;

    const current = readServerState();
    const updated = writeServerState({
      ...current,
      lastReadBookId: bookId,
      progress: { ...current.progress, [bookId]: page },
    });

    res.json({
      lastReadBookId: updated.lastReadBookId,
      progress: updated.progress,
    });
  });

  // API: Record Completed Quiz Stats
  app.post('/api/quiz/stats', (req: Request, res: Response) => {
    const rawCorrect = Number(req.body?.correctCount ?? 0);
    const rawTotal = Number(req.body?.totalCount ?? 0);
    if (!Number.isFinite(rawTotal) || rawTotal < 1 || rawTotal > 50) {
      res.status(400).json({ error: 'totalCount must be between 1 and 50' });
      return;
    }
    const totalCount = Math.floor(rawTotal);
    const correctCount = Number.isFinite(rawCorrect)
      ? Math.max(0, Math.min(totalCount, Math.floor(rawCorrect)))
      : 0;
    const accuracy = Math.round((correctCount / totalCount) * 100);

    const current = readServerState();
    const prev = current.quizStats || DEFAULT_QUIZ_STATS;
    const nextStats: QuizStats = {
      completed: prev.completed + 1,
      totalCorrect: prev.totalCorrect + correctCount,
      totalAnswered: prev.totalAnswered + totalCount,
      bestAccuracy: Math.max(prev.bestAccuracy, accuracy),
      streak: accuracy >= 60 ? prev.streak + 1 : 0,
    };

    const updated = writeServerState({ ...current, quizStats: nextStats });
    res.json({ quizStats: updated.quizStats });
  });

  function createGeminiClient(): GoogleGenAI | null {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  function mapGeminiError(err: unknown): { status: number; message: string } {
    const rawMessage = err instanceof Error ? err.message : String(err || 'Unknown AI error');
    const lower = rawMessage.toLowerCase();
    if (lower.includes('api key') || lower.includes('permission') || lower.includes('401') || lower.includes('403')) {
      return {
        status: 503,
        message: 'Gemini API authentication failed. Verify GEMINI_API_KEY in Settings > Secrets.',
      };
    }
    if (lower.includes('429') || lower.includes('quota') || lower.includes('rate')) {
      return {
        status: 429,
        message: 'AI rate limit reached briefly. Please try again in a few seconds.',
      };
    }
    return {
      status: 502,
      message: 'AI service could not complete this request right now. Please try again.',
    };
  }

  // API: Fast & Deep AI Problem Solver / Q&A
  app.post('/api/ai/solve', async (req: Request, res: Response) => {
    const rawQuestion = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    if (!rawQuestion || rawQuestion.length < 2) {
      res.status(400).json({ error: 'Please enter a question or problem to solve.' });
      return;
    }
    if (rawQuestion.length > 2000) {
      res.status(400).json({ error: 'Question must be 2000 characters or fewer.' });
      return;
    }

    const mode = req.body?.mode === 'deep' ? 'deep' : 'fast';
    const bookId = typeof req.body?.bookId === 'string' ? req.body.bookId.trim() : '';
    const book = bookId ? BOOK_MAP.get(bookId) : undefined;
    if (bookId && !book) {
      res.status(400).json({ error: 'Unknown bookId provided for context.' });
      return;
    }
    const chapterTitle =
      typeof req.body?.chapterTitle === 'string' ? req.body.chapterTitle.trim().slice(0, 120) : '';

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini AI is not configured yet. Add GEMINI_API_KEY in Settings > Secrets to enable live AI solving.',
      });
      return;
    }

    const contextBlock = book
      ? `Reference volume: "${book.title}" by ${book.author} (Rack ${book.rackCode}: ${book.rackName}, Wing: ${book.wing}${chapterTitle ? `, Chapter: ${chapterTitle}` : ''}).`
      : 'General academic and library reference context.';

    const startedAt = Date.now();
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: [
          `You are a crisp, accurate academic tutor inside Gen-z Library. Solve or answer the user's question directly and clearly.`,
          contextBlock,
          mode === 'fast'
            ? 'Mode: FAST ANSWER. Keep directAnswer ultra-concise (1-3 sentences or exact value) and provide 2-4 crisp bullet steps.'
            : 'Mode: DEEP STEP-BY-STEP. Verify calculations carefully, give a thorough directAnswer, and walk through 4-6 clear reasoning steps.',
          `Question/Problem:\n${rawQuestion}`,
        ].join('\n\n'),
        config: {
          thinkingConfig: {
            thinkingLevel: mode === 'deep' ? ThinkingLevel.HIGH : ThinkingLevel.LOW,
          },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              directAnswer: {
                type: Type.STRING,
                description: 'Direct, accurate final answer or concise explanation.',
              },
              stepByStep: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Ordered reasoning steps used to arrive at the answer.',
              },
              keyConcept: {
                type: Type.STRING,
                description: 'Core theorem, principle, or literary/scientific takeaway.',
              },
              quickCheck: {
                type: Type.STRING,
                description: 'A quick follow-up check question or verification tip.',
              },
            },
            required: ['directAnswer', 'stepByStep', 'keyConcept', 'quickCheck'],
          },
        },
      });

      const rawText = response.text?.trim() || '';
      if (!rawText) {
        res.status(502).json({ error: 'AI returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        directAnswer?: unknown;
        stepByStep?: unknown;
        keyConcept?: unknown;
        quickCheck?: unknown;
      };

      const directAnswer =
        typeof parsed.directAnswer === 'string' && parsed.directAnswer.trim()
          ? parsed.directAnswer.trim().slice(0, 2400)
          : '';
      if (!directAnswer) {
        res.status(502).json({ error: 'AI output did not include a valid answer.' });
        return;
      }

      const stepByStep = Array.isArray(parsed.stepByStep)
        ? parsed.stepByStep
            .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
            .slice(0, 8)
            .map((s) => s.trim().slice(0, 600))
        : [];

      const keyConcept =
        typeof parsed.keyConcept === 'string' ? parsed.keyConcept.trim().slice(0, 400) : '';
      const quickCheck =
        typeof parsed.quickCheck === 'string' ? parsed.quickCheck.trim().slice(0, 400) : '';

      res.json({
        directAnswer,
        stepByStep,
        keyConcept,
        quickCheck,
        mode,
        model: GEMINI_MODEL,
        latencyMs: Date.now() - startedAt,
        bookTitle: book?.title || null,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // API: Extended AI Quiz Generator (by topic, section, rack, or book across easy/medium/hard)
  app.post('/api/ai/quiz', async (req: Request, res: Response) => {
    const rawTopic = typeof req.body?.topic === 'string' ? req.body.topic.trim().slice(0, 160) : '';
    const bookId = typeof req.body?.bookId === 'string' ? req.body.bookId.trim() : '';
    const rackId = typeof req.body?.rackId === 'string' ? req.body.rackId.trim() : '';
    const sectionId = typeof req.body?.sectionId === 'string' ? req.body.sectionId.trim() : '';

    const book = bookId ? BOOK_MAP.get(bookId) : undefined;
    const rack = rackId ? RACK_MAP.get(rackId) : undefined;
    const section = sectionId ? SECTIONS.find((s) => s.id === sectionId) : undefined;

    if (bookId && !book) {
      res.status(400).json({ error: 'Unknown bookId selected.' });
      return;
    }
    if (rackId && !rack) {
      res.status(400).json({ error: 'Unknown rackId selected.' });
      return;
    }
    if (sectionId && !section) {
      res.status(400).json({ error: 'Unknown sectionId selected.' });
      return;
    }
    if (!rawTopic && !book && !rack && !section) {
      res.status(400).json({ error: 'Specify a topic, section, rack, or book to generate a quiz.' });
      return;
    }

    const difficulty =
      req.body?.difficulty === 'easy' || req.body?.difficulty === 'hard'
        ? req.body.difficulty
        : 'medium';
    const rawCount = Number(req.body?.count ?? 8);
    const count = Number.isFinite(rawCount) ? Math.max(3, Math.min(15, Math.floor(rawCount))) : 8;
    const variantHint =
      typeof req.body?.variantHint === 'number' && Number.isFinite(req.body.variantHint)
        ? Math.floor(req.body.variantHint)
        : 0;

    const normalizeStem = (text: string): string =>
      text
        .replace(/^(\s*\[[^\]]+\]\s*)+/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();

    const avoidRawList = Array.isArray(req.body?.avoidQuestions)
      ? req.body.avoidQuestions
          .filter((item: unknown): item is string => typeof item === 'string' && item.trim().length > 0)
          .slice(0, 60)
          .map((item: string) => item.trim().slice(0, 220))
      : [];
    const avoidSet = new Set<string>(avoidRawList.map(normalizeStem).filter(Boolean));

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini AI is not configured yet. Add GEMINI_API_KEY in Settings > Secrets to generate custom quizzes.',
      });
      return;
    }

    const scopeParts: string[] = [];
    if (section) {
      const memberRackNames = section.rackIds
        .map((id) => RACK_MAP.get(id))
        .filter((r): r is NonNullable<typeof r> => Boolean(r))
        .map((r) => `Rack ${r.code}: ${r.name}`)
        .join(', ');
      scopeParts.push(
        `Library Section: ${section.name} (${section.desc}). Disciplines covered: ${memberRackNames}.`
      );
    }
    if (rack) {
      scopeParts.push(`Library Discipline Rack ${rack.code}: ${rack.name} (${rack.tagline})`);
    }
    if (book) {
      const brief = getBookPublicationBrief(book);
      const chapters = getBookChapters(book)
        .filter((c) => c.number > 0)
        .map((c) => `${c.title}: ${c.subtitle}`)
        .join('; ');
      scopeParts.push(
        `Book: "${book.title}" by ${book.author} (Published ${brief.publishedYear}, ${brief.publisher}; Subject: ${book.rackName}; About: ${brief.aboutBook}; Chapters: ${chapters})`
      );
    }
    if (rawTopic) {
      scopeParts.push(`Focus topic: ${rawTopic}`);
    }

    const difficultyGuidance =
      difficulty === 'easy'
        ? 'Difficulty EASY: foundational terminology, key characters/authors, core historical dates, and straightforward single-concept checks.'
        : difficulty === 'hard'
          ? 'Difficulty HARD: deep analytical synthesis, multi-step problem solving, edge cases, formal theorems/proofs, or rigorous comparative critique across chapters.'
          : 'Difficulty MEDIUM: applied understanding, worked concepts, cause-and-effect reasoning, and chapter-level problem solving.';

    const avoidBlock =
      avoidRawList.length > 0
        ? `STRICT NON-REPEAT RULE (Attempt #${variantHint + 1}): Do NOT repeat, paraphrase, or ask about the same stems as these previously seen questions:\n- ${avoidRawList.slice(0, 35).join('\n- ')}`
        : '';

    const startedAt = Date.now();
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: [
          `Generate an extended, sharp, accurate ${count}-question multiple-choice quiz at ${difficulty.toUpperCase()} level.`,
          difficultyGuidance,
          scopeParts.join('\n'),
          avoidBlock,
          'Rules: Every question must be completely distinct (zero duplicates or reworded variants), directly tied to the requested scope, and contain exactly 4 plausible distinct options, 1 unambiguous correctIndex (0..3), a concise hint, and a clear explanation.',
        ]
          .filter(Boolean)
          .join('\n\n'),
        config: {
          thinkingConfig: {
            thinkingLevel: difficulty === 'hard' ? ThinkingLevel.MEDIUM : ThinkingLevel.LOW,
          },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'Concise quiz title.',
              },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    hint: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: ['question', 'options', 'correctIndex', 'hint', 'explanation'],
                },
              },
            },
            required: ['title', 'questions'],
          },
        },
      });

      const rawText = response.text?.trim() || '';
      if (!rawText) {
        res.status(502).json({ error: 'AI returned an empty quiz response.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        title?: unknown;
        questions?: Array<{
          question?: unknown;
          options?: unknown;
          correctIndex?: unknown;
          hint?: unknown;
          explanation?: unknown;
        }>;
      };

      const batchSeenStems = new Set<string>();
      const sanitizedQuestions: Array<{
        id: string;
        question: string;
        options: string[];
        correctIndex: number;
        hint: string;
        explanation: string;
      }> = [];

      if (Array.isArray(parsed.questions)) {
        for (let idx = 0; idx < parsed.questions.length; idx += 1) {
          const q = parsed.questions[idx];
          const prompt = typeof q.question === 'string' ? q.question.trim().slice(0, 500) : '';
          const normKey = normalizeStem(prompt);
          if (!prompt || !normKey || batchSeenStems.has(normKey) || avoidSet.has(normKey)) {
            continue;
          }
          const options = Array.isArray(q.options)
            ? q.options
                .filter((o): o is string => typeof o === 'string' && o.trim().length > 0)
                .slice(0, 4)
                .map((o) => o.trim().slice(0, 220))
            : [];
          if (options.length < 4) continue;
          const rawIdx = typeof q.correctIndex === 'number' ? Math.floor(q.correctIndex) : 0;
          const correctIndex = Math.max(0, Math.min(options.length - 1, rawIdx));
          const hint = typeof q.hint === 'string' ? q.hint.trim().slice(0, 260) : '';
          const explanation =
            typeof q.explanation === 'string' ? q.explanation.trim().slice(0, 600) : '';

          batchSeenStems.add(normKey);
          sanitizedQuestions.push({
            id: `ai-q-${Date.now()}-${sanitizedQuestions.length}`,
            question: prompt,
            options,
            correctIndex,
            hint: hint || 'Focus on the core definition or formula behind the prompt.',
            explanation:
              explanation || `Option ${String.fromCharCode(65 + correctIndex)} satisfies the condition.`,
          });
          if (sanitizedQuestions.length >= count) break;
        }
      }

      if (sanitizedQuestions.length === 0) {
        res.status(502).json({ error: 'Could not form unseen quiz questions from AI output. Try again.' });
        return;
      }

      const fallbackTitle = book
        ? `${book.title} Extended ${difficulty} Quiz`
        : rack
          ? `Rack ${rack.code}: ${rack.name} Quiz`
          : section
            ? `${section.name} Section Quiz`
            : `${rawTopic} Quiz`;

      res.json({
        title:
          typeof parsed.title === 'string' && parsed.title.trim()
            ? parsed.title.trim().slice(0, 120)
            : fallbackTitle,
        difficulty,
        questions: sanitizedQuestions,
        model: GEMINI_MODEL,
        latencyMs: Date.now() - startedAt,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // API: Verify Tough Concept & Generate 5-Scene Animated Explanation Video Script
  const VALID_VISUAL_MODES = new Set([
    'calculus-tangent',
    'fourier-waves',
    'graph-path',
    'carnot-cycle',
    'quantum-slit',
    'mohr-stress',
    'phasor-bode',
    'action-potential',
    'orbital-kepler',
    'game-matrix',
  ]);

  app.post('/api/concepts/verify', async (req: Request, res: Response) => {
    const rawConcept = typeof req.body?.concept === 'string' ? req.body.concept.trim().slice(0, 200) : '';
    if (rawConcept.length < 2) {
      res.status(400).json({ error: 'Enter a tough concept to verify and animate (at least 2 characters).' });
      return;
    }

    const rackId = typeof req.body?.rackId === 'string' ? req.body.rackId.trim() : '';
    const bookId = typeof req.body?.bookId === 'string' ? req.body.bookId.trim() : '';
    const rack = rackId ? RACK_MAP.get(rackId) : undefined;
    const book = bookId ? BOOK_MAP.get(bookId) : undefined;

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini AI is not configured yet. Add GEMINI_API_KEY in Settings > Secrets to verify custom tough concepts.',
      });
      return;
    }

    const contextLines: string[] = [];
    if (rack) contextLines.push(`Discipline Rack ${rack.code}: ${rack.name}`);
    if (book) contextLines.push(`Reference Volume: "${book.title}" by ${book.author}`);
    const catalogTitles = ALL_BOOKS.slice(0, 80)
      .map((b) => `"${b.title}" (${b.rackName})`)
      .join(', ');

    const startedAt = Date.now();
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: [
          'You are a rigorous STEM & Humanities Professor verifying a tough academic concept before rendering an animated explanation video.',
          `Concept to verify: ${rawConcept}`,
          contextLines.length ? contextLines.join(' | ') : 'Select the closest matching discipline.',
          `Sample catalog titles for citation if appropriate: ${catalogTitles}`,
          [
            'Verification Requirements:',
            '1. Verify formal accuracy, identify the #1 student misconception, and replace it with the exact verified truth and governing equation/law.',
            '2. Design a tight 5-scene animated explainer video script (~6-7 seconds per scene) where each scene builds visually toward intuition.',
            '3. Pick the closest visualMode from: calculus-tangent, fourier-waves, graph-path, carnot-cycle, quantum-slit, mohr-stress, phasor-bode, action-potential, orbital-kepler, game-matrix.',
          ].join('\n'),
        ].join('\n\n'),
        config: {
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verifiedTitle: { type: Type.STRING },
              discipline: { type: Type.STRING },
              difficultyBadge: { type: Type.STRING },
              whyItIsTough: { type: Type.STRING },
              commonMisconception: { type: Type.STRING },
              verifiedExplanation: { type: Type.STRING },
              governingFormula: { type: Type.STRING },
              visualMode: { type: Type.STRING },
              recommendedBookTitle: { type: Type.STRING },
              scenes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    durationSec: { type: Type.INTEGER },
                    narration: { type: Type.STRING },
                    equation: { type: Type.STRING },
                    keyVisualNote: { type: Type.STRING },
                  },
                  required: ['title', 'durationSec', 'narration', 'equation', 'keyVisualNote'],
                },
              },
            },
            required: [
              'verifiedTitle',
              'discipline',
              'difficultyBadge',
              'whyItIsTough',
              'commonMisconception',
              'verifiedExplanation',
              'governingFormula',
              'visualMode',
              'scenes',
            ],
          },
        },
      });

      const rawText = response.text?.trim() || '';
      if (!rawText) {
        res.status(502).json({ error: 'Concept verifier returned an empty response.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        verifiedTitle?: unknown;
        discipline?: unknown;
        difficultyBadge?: unknown;
        whyItIsTough?: unknown;
        commonMisconception?: unknown;
        verifiedExplanation?: unknown;
        governingFormula?: unknown;
        visualMode?: unknown;
        recommendedBookTitle?: unknown;
        scenes?: Array<{
          title?: unknown;
          durationSec?: unknown;
          narration?: unknown;
          equation?: unknown;
          keyVisualNote?: unknown;
        }>;
      };

      const rawVisual = typeof parsed.visualMode === 'string' ? parsed.visualMode.trim() : '';
      const visualMode = VALID_VISUAL_MODES.has(rawVisual) ? rawVisual : 'calculus-tangent';

      const scenes = Array.isArray(parsed.scenes)
        ? parsed.scenes
            .map((s, idx) => ({
              title:
                typeof s.title === 'string' && s.title.trim()
                  ? s.title.trim().slice(0, 90)
                  : `Scene ${idx + 1}`,
              durationSec:
                typeof s.durationSec === 'number' && Number.isFinite(s.durationSec)
                  ? Math.max(4, Math.min(12, Math.round(s.durationSec)))
                  : 6,
              narration:
                typeof s.narration === 'string' ? s.narration.trim().slice(0, 320) : '',
              equation:
                typeof s.equation === 'string' ? s.equation.trim().slice(0, 120) : '',
              keyVisualNote:
                typeof s.keyVisualNote === 'string' ? s.keyVisualNote.trim().slice(0, 180) : '',
            }))
            .filter((s) => s.narration.length > 0)
            .slice(0, 5)
        : [];

      if (scenes.length === 0) {
        res.status(502).json({ error: 'Verifier could not construct animation scenes. Please try again.' });
        return;
      }

      const recTitle =
        typeof parsed.recommendedBookTitle === 'string'
          ? parsed.recommendedBookTitle.trim().toLowerCase()
          : '';
      const matchedBook =
        book ||
        (recTitle
          ? ALL_BOOKS.find(
              (b) =>
                b.title.toLowerCase() === recTitle ||
                b.title.toLowerCase().includes(recTitle) ||
                recTitle.includes(b.title.toLowerCase())
            )
          : undefined) ||
        (rack ? ALL_BOOKS.find((b) => b.rackId === rack.id) : undefined) ||
        ALL_BOOKS[0];

      res.json({
        verifiedTitle:
          typeof parsed.verifiedTitle === 'string' && parsed.verifiedTitle.trim()
            ? parsed.verifiedTitle.trim().slice(0, 120)
            : rawConcept,
        discipline:
          typeof parsed.discipline === 'string' && parsed.discipline.trim()
            ? parsed.discipline.trim().slice(0, 80)
            : matchedBook.rackName,
        difficultyBadge:
          typeof parsed.difficultyBadge === 'string' && parsed.difficultyBadge.trim()
            ? parsed.difficultyBadge.trim().slice(0, 40)
            : 'Verified Tough Concept',
        verifiedStatus: 'Verified Academic Concept',
        whyItIsTough:
          typeof parsed.whyItIsTough === 'string'
            ? parsed.whyItIsTough.trim().slice(0, 400)
            : 'Multiple interacting variables create misleading surface intuition.',
        commonMisconception:
          typeof parsed.commonMisconception === 'string'
            ? parsed.commonMisconception.trim().slice(0, 400)
            : 'Relying on static averages instead of instantaneous or boundary behavior.',
        verifiedExplanation:
          typeof parsed.verifiedExplanation === 'string'
            ? parsed.verifiedExplanation.trim().slice(0, 700)
            : 'Applying the exact governing constraint resolves the paradox cleanly.',
        governingFormula:
          typeof parsed.governingFormula === 'string'
            ? parsed.governingFormula.trim().slice(0, 160)
            : 'y = f(x)',
        visualMode,
        bookId: matchedBook.id,
        bookTitle: matchedBook.title,
        scenes,
        model: GEMINI_MODEL,
        latencyMs: Date.now() - startedAt,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // API: Cached Per-Page Book-Specific AI Deep Study Expansion
  app.post('/api/books/:id/ai-page', async (req: Request, res: Response) => {
    const bookId = String(req.params.id);
    const book = BOOK_MAP.get(bookId);
    if (!book) {
      res.status(404).json({ error: 'Volume not found' });
      return;
    }

    const rawPage = Number(req.body?.page ?? 1);
    const page = Number.isFinite(rawPage)
      ? Math.max(1, Math.min(book.pages, Math.floor(rawPage)))
      : 1;

    const cacheKey = `${book.id}:${page}`;
    const cache = readAiPageCache();
    if (cache[cacheKey]) {
      res.json({ ...cache[cacheKey], cached: true });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini AI is not configured yet. Add GEMINI_API_KEY in Settings > Secrets to load live AI book page expansions.',
      });
      return;
    }

    const chapters = getBookChapters(book);
    const ch = chapters.find((c) => page >= c.page && page <= c.endPage) || chapters[0];
    const focusTopic =
      typeof req.body?.focusTopic === 'string' ? req.body.focusTopic.trim().slice(0, 140) : '';

    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: [
          `Write an authentic, high-value study expansion specifically for Page ${page} of "${book.title}" by ${book.author} (Discipline: ${book.rackName}).`,
          `Active chapter: ${ch.title} (${ch.subtitle}).${focusTopic ? ` Sub-topic focus: ${focusTopic}.` : ''}`,
          'Avoid generic boilerplate. Reference real ideas, characters, formulas, systems, events, or arguments specifically from this book and chapter.',
        ].join('\n\n'),
        config: {
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sectionTitle: { type: Type.STRING, description: 'Specific page topic title.' },
              deepNote: {
                type: Type.STRING,
                description: 'Detailed 2-3 sentence explanation tailored specifically to this book and chapter.',
              },
              workedExample: {
                type: Type.STRING,
                description: 'A concrete worked problem, code trace, plot beat, or historical example from this book.',
              },
              keyFact: {
                type: Type.STRING,
                description: 'One crisp memorable insight or theorem from this section.',
              },
            },
            required: ['sectionTitle', 'deepNote', 'workedExample', 'keyFact'],
          },
        },
      });

      const rawText = response.text?.trim() || '';
      if (!rawText) {
        res.status(502).json({ error: 'AI returned an empty page note. Please retry.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        sectionTitle?: unknown;
        deepNote?: unknown;
        workedExample?: unknown;
        keyFact?: unknown;
      };

      const entry: AiBookPageData = {
        bookId: book.id,
        page,
        sectionTitle:
          typeof parsed.sectionTitle === 'string' && parsed.sectionTitle.trim()
            ? parsed.sectionTitle.trim().slice(0, 140)
            : `${ch.title} — Deep Note`,
        deepNote:
          typeof parsed.deepNote === 'string' && parsed.deepNote.trim()
            ? parsed.deepNote.trim().slice(0, 1200)
            : '',
        workedExample:
          typeof parsed.workedExample === 'string' ? parsed.workedExample.trim().slice(0, 1000) : '',
        keyFact: typeof parsed.keyFact === 'string' ? parsed.keyFact.trim().slice(0, 360) : '',
        model: GEMINI_MODEL,
        cached: false,
      };

      if (!entry.deepNote) {
        res.status(502).json({ error: 'AI page output was incomplete.' });
        return;
      }

      cache[cacheKey] = entry;
      writeAiPageCache(cache);
      res.json(entry);
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // API: Library Help Desk Tickets (GET / POST / PATCH / DELETE)
  app.get('/api/help/tickets', (_req: Request, res: Response) => {
    const current = readServerState();
    res.json({ tickets: current.helpTickets });
  });

  app.post('/api/help/tickets', (req: Request, res: Response) => {
    const rawCategory = typeof req.body?.category === 'string' ? req.body.category.trim() : 'general';
    const category: HelpTicketCategory = VALID_HELP_CATEGORIES.has(
      rawCategory as HelpTicketCategory
    )
      ? (rawCategory as HelpTicketCategory)
      : 'general';
    const priority: HelpTicketPriority = req.body?.priority === 'urgent' ? 'urgent' : 'normal';
    const subject =
      typeof req.body?.subject === 'string' ? req.body.subject.trim().slice(0, 140) : '';
    const details =
      typeof req.body?.details === 'string' ? req.body.details.trim().slice(0, 1500) : '';
    const relatedBookTitle =
      typeof req.body?.relatedBookTitle === 'string' && req.body.relatedBookTitle.trim()
        ? req.body.relatedBookTitle.trim().slice(0, 140)
        : undefined;

    if (subject.length < 2) {
      res.status(400).json({ error: 'Please enter a brief subject (at least 2 characters).' });
      return;
    }
    if (details.length < 5) {
      res.status(400).json({ error: 'Please describe how we can help (at least 5 characters).' });
      return;
    }

    const ticket: HelpTicket = {
      id: `hlp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      category,
      subject,
      details,
      priority,
      status: 'open',
      createdAt: new Date().toISOString(),
      relatedBookTitle,
    };

    const current = readServerState();
    const updated = writeServerState({
      ...current,
      helpTickets: [ticket, ...current.helpTickets].slice(0, 60),
    });

    res.status(201).json({
      ticket,
      tickets: updated.helpTickets,
    });
  });

  app.patch('/api/help/tickets/:id', (req: Request, res: Response) => {
    const ticketId = String(req.params.id);
    const rawStatus = req.body?.status;
    if (rawStatus !== 'open' && rawStatus !== 'resolved') {
      res.status(400).json({ error: 'Status must be open or resolved.' });
      return;
    }

    const current = readServerState();
    const existing = current.helpTickets.find((t) => t.id === ticketId);
    if (!existing) {
      res.status(404).json({ error: 'Help ticket not found.' });
      return;
    }

    const nextTickets = current.helpTickets.map((t) =>
      t.id === ticketId ? { ...t, status: rawStatus as HelpTicketStatus } : t
    );
    const updated = writeServerState({ ...current, helpTickets: nextTickets });
    const updatedTicket = updated.helpTickets.find((t) => t.id === ticketId) || existing;

    res.json({
      ticket: updatedTicket,
      tickets: updated.helpTickets,
    });
  });

  app.delete('/api/help/tickets/:id', (req: Request, res: Response) => {
    const ticketId = String(req.params.id);
    const current = readServerState();
    const exists = current.helpTickets.some((t) => t.id === ticketId);
    if (!exists) {
      res.status(404).json({ error: 'Help ticket not found.' });
      return;
    }

    const nextTickets = current.helpTickets.filter((t) => t.id !== ticketId);
    const updated = writeServerState({ ...current, helpTickets: nextTickets });
    res.json({ tickets: updated.helpTickets });
  });

  // API: AI Librarian Help Desk Concierge (Grounded in Live Catalog)
  app.post('/api/help/ask', async (req: Request, res: Response) => {
    const question =
      typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 1500) : '';
    if (question.length < 2) {
      res.status(400).json({ error: 'Please ask a library question or describe what you need.' });
      return;
    }

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini AI is not configured yet. Add GEMINI_API_KEY in Settings > Secrets to chat with the AI Librarian.',
      });
      return;
    }

    const tokens: string[] = String(question)
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t: string) => t.length >= 3);

    const matchedBooks = ALL_BOOKS.map((book) => {
      const hay = `${book.title} ${book.author} ${book.rackName} ${book.wing} rack ${book.rackCode}`.toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (hay.includes(tok)) score += 2;
        if (book.title.toLowerCase().includes(tok)) score += 3;
      }
      return { book, score };
    })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((x) => x.book);

    const candidateBooks = matchedBooks.length > 0 ? matchedBooks : ALL_BOOKS.slice(0, 12);
    const catalogContext = candidateBooks
      .map(
        (b) =>
          `- "${b.title}" by ${b.author} [id=${b.id}, Rack ${b.rackCode}: ${b.rackName}, Shelf ${b.shelf}, Spot ${b.spot}, ${b.wing}]`
      )
      .join('\n');

    const racksOverview = RACKS.map((r) => `Rack ${r.code}: ${r.name} (${r.wing})`).join('; ');
    const startedAt = Date.now();

    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: [
          'You are the Head Reference Librarian at the Gen-z Library Conservatory Help Desk.',
          'App Capabilities you can guide patrons to:',
          '- All Racks (Wood Shelves or Folio Cards) across Racks A-T in 4 Conservatory Wings',
          '- Floor Map (visual rack directory A-T)',
          '- Animated Page Reader (double-page spread, Keyboard Left/Right arrows, Font size, Zoom %, Bookmark, Chapters sidebar, AI Deep Page Notes button)',
          '- Quiz & AI Desk (curated discipline quizzes, custom AI quiz generator, Fast & Deep Problem Solver)',
          '- My Shelf & Bookmarks & Notes (saved volumes and personal margin notes)',
          '- Help Desk Ticket form (submit missing book requests or technical issues)',
          `Racks Directory:\n${racksOverview}`,
          `Most relevant catalog volumes:\n${catalogContext}`,
          `Patron Help Question:\n${question}`,
        ].join('\n\n'),
        config: {
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              answer: {
                type: Type.STRING,
                description: 'Direct, practical, friendly librarian guidance answering the question.',
              },
              steps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 to 4 actionable next steps for the patron inside the library.',
              },
              suggestedSection: {
                type: Type.STRING,
                description: 'Most helpful section name (All Racks, Floor Map, Reading Room, Quiz & AI Desk, My Shelf, Bookmarks & Notes).',
              },
              recommendedTitles: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    reason: { type: Type.STRING },
                  },
                  required: ['title', 'reason'],
                },
                description: 'Up to 3 relevant books from the catalog context if helpful.',
              },
            },
            required: ['answer', 'steps', 'suggestedSection', 'recommendedTitles'],
          },
        },
      });

      const rawText = response.text?.trim() || '';
      if (!rawText) {
        res.status(502).json({ error: 'Librarian AI returned an empty answer. Please retry.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        answer?: unknown;
        steps?: unknown;
        suggestedSection?: unknown;
        recommendedTitles?: Array<{ title?: unknown; reason?: unknown }>;
      };

      const answer =
        typeof parsed.answer === 'string' && parsed.answer.trim()
          ? parsed.answer.trim().slice(0, 2000)
          : '';
      if (!answer) {
        res.status(502).json({ error: 'Librarian response was incomplete.' });
        return;
      }

      const steps = Array.isArray(parsed.steps)
        ? parsed.steps
            .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
            .slice(0, 5)
            .map((s) => s.trim().slice(0, 260))
        : [];

      const suggestedSection =
        typeof parsed.suggestedSection === 'string' && parsed.suggestedSection.trim()
          ? parsed.suggestedSection.trim().slice(0, 80)
          : 'All Racks';

      const recommendations: Array<{
        bookId: string;
        title: string;
        author: string;
        rackCode: string;
        rackName: string;
        shelf: number;
        spot: number;
        reason: string;
      }> = [];

      if (Array.isArray(parsed.recommendedTitles)) {
        const seen = new Set<string>();
        for (const item of parsed.recommendedTitles) {
          const titleRaw = typeof item.title === 'string' ? item.title.trim().toLowerCase() : '';
          if (!titleRaw) continue;
          const match = ALL_BOOKS.find(
            (b) =>
              b.title.toLowerCase() === titleRaw ||
              b.title.toLowerCase().includes(titleRaw) ||
              titleRaw.includes(b.title.toLowerCase())
          );
          if (match && !seen.has(match.id)) {
            seen.add(match.id);
            recommendations.push({
              bookId: match.id,
              title: match.title,
              author: match.author,
              rackCode: match.rackCode,
              rackName: match.rackName,
              shelf: match.shelf,
              spot: match.spot,
              reason:
                typeof item.reason === 'string' && item.reason.trim()
                  ? item.reason.trim().slice(0, 220)
                  : `Located on Rack ${match.rackCode}, Shelf ${match.shelf}, Spot ${match.spot}.`,
            });
          }
          if (recommendations.length >= 3) break;
        }
      }

      res.json({
        answer,
        steps,
        suggestedSection,
        recommendations,
        model: GEMINI_MODEL,
        latencyMs: Date.now() - startedAt,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  const hasBuiltDist = fs.existsSync(path.resolve(distDir, 'index.html'));
  const isDevRunner =
    process.env.npm_lifecycle_event === 'dev' ||
    process.execArgv.some((arg) => arg.includes('tsx'));
  const isProd =
    process.env.NODE_ENV === 'production' || (hasBuiltDist && !isDevRunner);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Gen-z Library server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Gen-z Library server:', err);
  process.exit(1);
});
