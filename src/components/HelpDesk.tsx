import React, { useMemo, useState } from 'react';
import {
  askHelpDeskLibrarian,
  createHelpTicketOnServer,
  deleteHelpTicketOnServer,
  type HelpDeskAskResponse,
  updateHelpTicketStatusOnServer,
} from '../api/libraryClient';
import { ALL_BOOKS, type Book, RACKS } from '../data/libraryCatalog';
import type {
  HelpTicket,
  HelpTicketCategory,
  HelpTicketPriority,
  HelpTicketStatus,
} from '../utils/storage';
import type { LibraryView } from './Sidebar';

interface HelpDeskProps {
  activeReadingBook: Book;
  tickets: HelpTicket[];
  onUpdateTickets: (nextTickets: HelpTicket[]) => void;
  onOpenReader: (bookId: string, page?: number) => void;
  onLocateBook: (bookId: string) => void;
  onSelectView: (view: LibraryView) => void;
  onSelectRack: (rackId: string) => void;
}

type GuideCategory = 'all' | 'finding' | 'reader' | 'quiz' | 'shelf';

interface HelpGuideItem {
  id: string;
  category: Exclude<GuideCategory, 'all'>;
  categoryLabel: string;
  question: string;
  answer: string;
  actionLabel?: string;
  actionView?: LibraryView;
}

const HELP_GUIDES: HelpGuideItem[] = [
  {
    id: 'guide-find-rack',
    category: 'finding',
    categoryLabel: 'Finding Books',
    question: 'How do I locate a specific book or subject across Racks A through T?',
    answer:
      'Use the catalog search bar at the top of the hall to filter by book title, author name, or Rack letter (for example, "Rack C"). You can also open the Floor Map to inspect all 20 racks grouped into 4 Conservatory Wings and walk straight to any shelf.',
    actionLabel: 'Open Floor Map',
    actionView: 'floor-map',
  },
  {
    id: 'guide-reader-controls',
    category: 'reader',
    categoryLabel: 'Page Reader',
    question: 'What controls are available inside the animated book reader?',
    answer:
      'Turn spreads with the Next/Previous buttons or your Left and Right keyboard arrows. The top toolbar lets you jump chapters, toggle the table of contents, adjust reading font size (12px–24px), zoom (70%–160%), drop a page bookmark, or open an AI Deep Page Note on the current spread.',
    actionLabel: 'Open Reading Room',
    actionView: 'reading-room',
  },
  {
    id: 'guide-quiz-ai',
    category: 'quiz',
    categoryLabel: 'Quiz & AI',
    question: 'How do the Quiz Lab and AI Problem Solver work?',
    answer:
      'Open Quiz & AI Desk to run curated discipline decks with instant answer explanations and streak tracking, generate a custom quiz from any topic, rack, or book, or ask the Problem Solver in Fast Answer mode for quick solutions or Deep Step-by-Step mode for worked proofs.',
    actionLabel: 'Open Quiz & AI Desk',
    actionView: 'quiz',
  },
  {
    id: 'guide-shelf-notes',
    category: 'shelf',
    categoryLabel: 'Shelf & Notes',
    question: 'Where are my saved books, page bookmarks, and margin notes stored?',
    answer:
      'Saving a volume from a rack inspector adds it to My Shelf, while Bookmark inside the reader pins your exact spread under Bookmarks & Notes alongside freeform study margin notes. Changes sync automatically with the library server and your local browser storage.',
    actionLabel: 'Open Bookmarks & Notes',
    actionView: 'bookmarks',
  },
  {
    id: 'guide-ai-key',
    category: 'quiz',
    categoryLabel: 'Quiz & AI',
    question: 'What should I do if AI features report that GEMINI_API_KEY is not configured?',
    answer:
      'Curated quizzes, full book spreads, bookmarks, shelf saves, catalog search, and Help Desk tickets work without an API key. To enable live AI Librarian answers, custom AI quizzes, and deep AI page notes, configure GEMINI_API_KEY in Settings > Secrets.',
  },
  {
    id: 'guide-missing-book',
    category: 'finding',
    categoryLabel: 'Finding Books',
    question: 'Can I request a new title, report a page issue, or log a study help ticket?',
    answer:
      'Yes. Submit a request in the Support & Book Request Desk below using the Book Request or Page Reader Issue category. Submitted requests remain tracked in your Help Desk queue so you can mark them resolved or remove them once handled.',
  },
];

const SAMPLE_LIBRARIAN_QUESTIONS: string[] = [
  'Where can I find books on calculus, physics, or differential equations?',
  'Which computer science and algorithms books do you recommend first?',
  'How do I save a bookmark and write study margin notes for a book?',
  'Where are manga, graphic novels, and illustrated story volumes shelved?',
];

const CATEGORY_LABELS: Record<HelpTicketCategory, string> = {
  'book-request': 'Book Request',
  navigation: 'Catalog & Navigation',
  'reader-issue': 'Page Reader Issue',
  'quiz-ai': 'Quiz & AI Help',
  general: 'General Inquiry',
};

function formatTicketDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function sectionNameToView(sectionName: string): LibraryView | null {
  const lower = sectionName.toLowerCase();
  if (lower.includes('floor')) return 'floor-map';
  if (lower.includes('reading')) return 'reading-room';
  if (lower.includes('quiz') || lower.includes('ai')) return 'quiz';
  if (lower.includes('bookmark') || lower.includes('note')) return 'bookmarks';
  if (lower.includes('shelf')) return 'my-shelf';
  if (lower.includes('rack')) return 'racks';
  return null;
}

export const HelpDesk: React.FC<HelpDeskProps> = ({
  activeReadingBook,
  tickets,
  onUpdateTickets,
  onOpenReader,
  onLocateBook,
  onSelectView,
  onSelectRack,
}) => {
  // --- Librarian Concierge & Instant Catalog Search ---
  const [questionInput, setQuestionInput] = useState('');
  const [askingAi, setAskingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState<HelpDeskAskResponse | null>(null);

  // --- Guides & FAQs ---
  const [guideFilter, setGuideFilter] = useState<GuideCategory>('all');
  const [guideSearch, setGuideSearch] = useState('');
  const [expandedGuideId, setExpandedGuideId] = useState<string>(HELP_GUIDES[0].id);

  // --- Help Ticket Submission & Queue ---
  const [ticketCategory, setTicketCategory] = useState<HelpTicketCategory>('book-request');
  const [ticketPriority, setTicketPriority] = useState<HelpTicketPriority>('normal');
  const [ticketBookTitle, setTicketBookTitle] = useState('');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDetails, setTicketDetails] = useState('');
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [ticketFeedback, setTicketFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(
    null
  );
  const [ticketStatusFilter, setTicketStatusFilter] = useState<'all' | HelpTicketStatus>('all');
  const [ticketQuery, setTicketQuery] = useState('');
  const [busyTicketId, setBusyTicketId] = useState<string | null>(null);

  const openTicketCount = useMemo(
    () => tickets.filter((t) => t.status === 'open').length,
    [tickets]
  );
  const resolvedTicketCount = tickets.length - openTicketCount;

  // Instant catalog matches while typing a help question
  const instantCatalogMatches = useMemo(() => {
    const tokens = questionInput
      .trim()
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 2);
    if (tokens.length === 0) return [];

    return ALL_BOOKS.map((book) => {
      const hay = `${book.title} ${book.author} ${book.rackName} ${book.wing} rack ${book.rackCode}`.toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (hay.includes(tok)) score += 1;
        if (book.title.toLowerCase().includes(tok)) score += 2;
      }
      return { book, score };
    })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((entry) => entry.book);
  }, [questionInput]);

  const filteredGuides = useMemo(() => {
    const q = guideSearch.trim().toLowerCase();
    return HELP_GUIDES.filter((item) => {
      if (guideFilter !== 'all' && item.category !== guideFilter) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [guideFilter, guideSearch]);

  const filteredTickets = useMemo(() => {
    const q = ticketQuery.trim().toLowerCase();
    return tickets.filter((t) => {
      if (ticketStatusFilter !== 'all' && t.status !== ticketStatusFilter) return false;
      if (!q) return true;
      return (
        t.subject.toLowerCase().includes(q) ||
        t.details.toLowerCase().includes(q) ||
        CATEGORY_LABELS[t.category].toLowerCase().includes(q) ||
        (t.relatedBookTitle ? t.relatedBookTitle.toLowerCase().includes(q) : false)
      );
    });
  }, [tickets, ticketStatusFilter, ticketQuery]);

  const handleAskLibrarian = async (e?: React.FormEvent, overridePrompt?: string) => {
    if (e) e.preventDefault();
    const prompt = (overridePrompt ?? questionInput).trim();
    if (prompt.length < 2) {
      setAiError('Enter a question or book topic for the Reference Librarian.');
      return;
    }
    if (overridePrompt) setQuestionInput(overridePrompt);

    setAskingAi(true);
    setAiError(null);
    const result = await askHelpDeskLibrarian(prompt);
    setAskingAi(false);

    if (!result.ok) {
      setAiError(result.error);
      return;
    }
    setAiResponse(result.data);
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    const subject = ticketSubject.trim();
    const details = ticketDetails.trim();
    if (subject.length < 2) {
      setTicketFeedback({
        type: 'error',
        text: 'Please enter a brief subject (at least 2 characters).',
      });
      return;
    }
    if (details.length < 5) {
      setTicketFeedback({
        type: 'error',
        text: 'Please add details describing what you need (at least 5 characters).',
      });
      return;
    }

    setSubmittingTicket(true);
    setTicketFeedback(null);
    const result = await createHelpTicketOnServer({
      category: ticketCategory,
      priority: ticketPriority,
      subject,
      details,
      relatedBookTitle: ticketBookTitle.trim() || undefined,
    });
    setSubmittingTicket(false);

    if (!result.ok) {
      setTicketFeedback({ type: 'error', text: result.error });
      return;
    }

    onUpdateTickets(result.data.tickets);
    setTicketSubject('');
    setTicketDetails('');
    setTicketBookTitle('');
    setTicketPriority('normal');
    setTicketFeedback({
      type: 'ok',
      text: `Request logged (${result.data.ticket.id}).`,
    });
  };

  const handleToggleTicketStatus = async (ticket: HelpTicket) => {
    const nextStatus: HelpTicketStatus = ticket.status === 'open' ? 'resolved' : 'open';
    setBusyTicketId(ticket.id);
    const result = await updateHelpTicketStatusOnServer(ticket.id, nextStatus);
    setBusyTicketId(null);

    if (!result.ok) {
      setTicketFeedback({ type: 'error', text: result.error });
      return;
    }
    onUpdateTickets(result.data.tickets);
  };

  const handleDeleteTicket = async (ticketId: string) => {
    setBusyTicketId(ticketId);
    const result = await deleteHelpTicketOnServer(ticketId);
    setBusyTicketId(null);

    if (!result.ok) {
      setTicketFeedback({ type: 'error', text: result.error });
      return;
    }
    onUpdateTickets(result.data.tickets);
  };

  const suggestedView = aiResponse ? sectionNameToView(aiResponse.suggestedSection) : null;

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Help Desk Header & Quick Library Shortcuts */}
      <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-start justify-between gap-gutter-md">
          <div className="max-w-2xl">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary">
              Conservatory Patron Support
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface mt-1">
              Library Help Desk
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Find exact Rack, Shelf, and Spot coordinates, consult the Reference Librarian, browse
              reader guides, or submit a book request and support ticket.
            </p>
          </div>

          <div className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            <span className="text-light-primary font-semibold">{openTicketCount} Open</span>
            <span> · </span>
            <span>{resolvedTicketCount} Resolved</span>
            <span> · </span>
            <span>{ALL_BOOKS.length} Volumes</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
          <button
            type="button"
            onClick={() => onSelectView('racks')}
            className="inline-flex items-center gap-gutter-xs rounded-md bg-light-primary px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-primary hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              shelves
            </span>
            <span>Browse Racks A–T</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectView('floor-map')}
            className="inline-flex items-center gap-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              map
            </span>
            <span>Open Floor Map</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectView('quiz')}
            className="inline-flex items-center gap-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              quiz
            </span>
            <span>Open Quiz &amp; AI Desk</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenReader(activeReadingBook.id)}
            className="inline-flex items-center gap-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              menu_book
            </span>
            <span>Resume {activeReadingBook.title}</span>
          </button>
        </div>
      </section>

      {/* Section 1: Reference Librarian & Instant Catalog Finder */}
      <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-baseline justify-between gap-gutter-sm">
          <div>
            <h3 className="font-headline text-headline-md text-light-on-surface">
              Ask the Reference Librarian
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Search catalog locations instantly as you type, or ask the AI Librarian for tailored
              recommendations and how-to steps.
            </p>
          </div>
          <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
            {RACKS.length} Racks · 4 Wings
          </span>
        </div>

        <form onSubmit={handleAskLibrarian} className="flex flex-col sm:flex-row gap-gutter-sm">
          <input
            type="text"
            value={questionInput}
            onChange={(e) => setQuestionInput(e.target.value)}
            aria-label="Ask the Reference Librarian or type a book topic"
            placeholder="Ask how to find a book, use reader tools, or request recommendations..."
            className="flex-1 rounded-md border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
          />
          <button
            type="submit"
            disabled={askingAi}
            className="inline-flex items-center justify-center gap-gutter-xs rounded-md bg-light-primary px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              support_agent
            </span>
            <span>{askingAi ? 'Consulting Archive...' : 'Ask Librarian'}</span>
          </button>
        </form>

        {/* Quick Sample Inquiries */}
        <div className="flex flex-wrap items-center gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant mr-1">
            Common questions:
          </span>
          {SAMPLE_LIBRARIAN_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => void handleAskLibrarian(undefined, q)}
              className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-1 font-body text-body-sm text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer text-left"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Instant Local Catalog Lookup (works offline / without API key) */}
        {instantCatalogMatches.length > 0 && (
          <div className="border-t border-light-outline-variant pt-gutter-md flex flex-col gap-gutter-sm">
            <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary tabular-nums">
              Instant Catalog Matches ({instantCatalogMatches.length})
            </span>
            <div className="divide-y divide-light-outline-variant border border-light-outline-variant rounded-lg bg-light-surface">
              {instantCatalogMatches.map((book) => (
                <div
                  key={book.id}
                  className="flex flex-wrap items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm"
                >
                  <div className="min-w-0">
                    <p className="font-title text-title-sm text-light-on-surface truncate">
                      {book.title}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      {book.author} · Rack {book.rackCode} ({book.rackName}) · Shelf {book.shelf},
                      Spot {book.spot}
                    </p>
                  </div>
                  <div className="flex items-center gap-gutter-xs shrink-0">
                    <button
                      type="button"
                      onClick={() => onLocateBook(book.id)}
                      className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-1 font-label text-label-sm text-light-on-surface hover:bg-light-surface-container cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Locate on Rack
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenReader(book.id)}
                      className="rounded-md bg-light-primary px-gutter-sm py-1 font-label text-label-sm text-light-on-primary hover:bg-light-primary-container cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Open Book
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI Error Notice */}
        {aiError && (
          <div
            role="alert"
            className="rounded-lg border border-light-error/40 bg-light-error-container/30 px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
          >
            {aiError}
          </div>
        )}

        {/* AI Librarian Response */}
        {aiResponse && (
          <div className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-xs">
              <span className="font-mono text-mono-sm uppercase tracking-wider text-light-primary">
                Reference Desk Guidance · {aiResponse.suggestedSection}
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {aiResponse.latencyMs} ms
              </span>
            </div>

            <p className="font-body text-body-lg text-light-on-surface leading-relaxed">
              {aiResponse.answer}
            </p>

            {aiResponse.steps.length > 0 && (
              <ol className="list-decimal pl-5 flex flex-col gap-1 font-body text-body-md text-light-on-surface-variant">
                {aiResponse.steps.map((step, idx) => (
                  <li key={`${idx}-${step.slice(0, 16)}`}>{step}</li>
                ))}
              </ol>
            )}

            {suggestedView && (
              <div>
                <button
                  type="button"
                  onClick={() => onSelectView(suggestedView)}
                  className="inline-flex items-center gap-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-sm text-light-primary hover:bg-light-surface-container cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Go to {aiResponse.suggestedSection}</span>
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </div>
            )}

            {aiResponse.recommendations.length > 0 && (
              <div className="border-t border-light-outline-variant pt-gutter-md flex flex-col gap-gutter-sm">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                  Recommended Catalog Volumes
                </span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                  {aiResponse.recommendations.map((rec) => (
                    <div
                      key={rec.bookId}
                      className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md flex flex-col justify-between gap-gutter-sm"
                    >
                      <div>
                        <p className="font-title text-title-sm text-light-on-surface">
                          {rec.title}
                        </p>
                        <p className="font-mono text-mono-sm text-light-secondary tabular-nums mt-0.5">
                          Rack {rec.rackCode} · Shelf {rec.shelf} · Spot {rec.spot}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                          {rec.reason}
                        </p>
                      </div>
                      <div className="flex items-center gap-gutter-xs pt-gutter-xs">
                        <button
                          type="button"
                          onClick={() => onOpenReader(rec.bookId)}
                          className="rounded-md bg-light-primary px-gutter-sm py-1 font-label text-label-sm text-light-on-primary hover:bg-light-primary-container cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Open Book
                        </button>
                        <button
                          type="button"
                          onClick={() => onLocateBook(rec.bookId)}
                          className="rounded-md border border-light-outline-variant px-gutter-sm py-1 font-label text-label-sm text-light-on-surface hover:bg-light-surface-container cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Locate
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Section 2: Guides & Frequently Asked Questions */}
      <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h3 className="font-headline text-headline-md text-light-on-surface">
              Library Guides &amp; FAQs
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Quick instructions for navigating racks, reading spreads, quizzes, and saved notes.
            </p>
          </div>
          <input
            type="search"
            value={guideSearch}
            onChange={(e) => setGuideSearch(e.target.value)}
            aria-label="Filter help guides"
            placeholder="Filter guides..."
            className="w-full sm:w-64 rounded-md border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-gutter-xs" role="tablist" aria-label="Guide topics">
          {(
            [
              { id: 'all', label: 'All Guides' },
              { id: 'finding', label: 'Finding Books' },
              { id: 'reader', label: 'Page Reader' },
              { id: 'quiz', label: 'Quiz & AI' },
              { id: 'shelf', label: 'Shelf & Notes' },
            ] as Array<{ id: GuideCategory; label: string }>
          ).map((tab) => {
            const active = guideFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setGuideFilter(tab.id)}
                className={`rounded-md px-gutter-md py-gutter-xs font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {filteredGuides.length === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant py-gutter-md">
            No help guides matched &ldquo;{guideSearch}&rdquo;. Try another keyword or submit a
            question below.
          </p>
        ) : (
          <div className="divide-y divide-light-outline-variant border border-light-outline-variant rounded-lg bg-light-surface">
            {filteredGuides.map((item) => {
              const expanded = expandedGuideId === item.id;
              return (
                <div key={item.id} className="p-gutter-md">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setExpandedGuideId(expanded ? '' : item.id)}
                    className="w-full flex items-center justify-between gap-gutter-md text-left cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span className="block font-mono text-mono-sm uppercase tracking-wider text-light-secondary">
                        {item.categoryLabel}
                      </span>
                      <span className="block font-title text-title-sm text-light-on-surface mt-0.5">
                        {item.question}
                      </span>
                    </div>
                    <span
                      className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0"
                      aria-hidden="true"
                    >
                      {expanded ? 'expand_less' : 'expand_more'}
                    </span>
                  </button>

                  {expanded && (
                    <div className="mt-gutter-sm pt-gutter-sm border-t border-light-outline-variant/60 flex flex-col gap-gutter-sm">
                      <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                        {item.answer}
                      </p>
                      {item.actionView && item.actionLabel && (
                        <div>
                          <button
                            type="button"
                            onClick={() => onSelectView(item.actionView!)}
                            className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-sm text-light-primary hover:bg-light-surface-container cursor-pointer whitespace-nowrap shrink-0"
                          >
                            {item.actionLabel}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: Support & Book Request Ticket Desk */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Submit Help / Book Request Form */}
        <form
          onSubmit={handleCreateTicket}
          className="lg:col-span-5 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl shadow-sm flex flex-col gap-gutter-md"
        >
          <div>
            <h3 className="font-headline text-headline-md text-light-on-surface">
              Submit Help or Book Request
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
              Request a new volume, report a reader formatting bug, or log a study inquiry.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">Category</span>
              <select
                value={ticketCategory}
                onChange={(e) => setTicketCategory(e.target.value as HelpTicketCategory)}
                className="rounded-md border border-light-outline-variant bg-light-surface px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              >
                <option value="book-request">Book Request</option>
                <option value="navigation">Catalog &amp; Navigation</option>
                <option value="reader-issue">Page Reader Issue</option>
                <option value="quiz-ai">Quiz &amp; AI Help</option>
                <option value="general">General Inquiry</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">Priority</span>
              <select
                value={ticketPriority}
                onChange={(e) => setTicketPriority(e.target.value as HelpTicketPriority)}
                className="rounded-md border border-light-outline-variant bg-light-surface px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              >
                <option value="normal">Normal</option>
                <option value="urgent">Urgent</option>
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface">
              Related Book (optional)
            </span>
            <input
              type="text"
              list="help-desk-catalog-titles"
              value={ticketBookTitle}
              onChange={(e) => setTicketBookTitle(e.target.value)}
              maxLength={140}
              placeholder="Choose or type a book title..."
              className="rounded-md border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
            />
            <datalist id="help-desk-catalog-titles">
              {ALL_BOOKS.map((b) => (
                <option key={b.id} value={b.title} />
              ))}
            </datalist>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface">Subject</span>
            <input
              type="text"
              value={ticketSubject}
              onChange={(e) => setTicketSubject(e.target.value)}
              maxLength={140}
              required
              placeholder="Brief summary of what you need"
              className="rounded-md border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface">Details</span>
            <textarea
              value={ticketDetails}
              onChange={(e) => setTicketDetails(e.target.value)}
              rows={4}
              maxLength={1500}
              required
              placeholder="Include topic, rack letter, book title, or steps to reproduce..."
              className="rounded-md border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
            />
          </label>

          {ticketFeedback && (
            <p
              role={ticketFeedback.type === 'error' ? 'alert' : 'status'}
              className={`font-body text-body-sm ${
                ticketFeedback.type === 'error' ? 'text-light-error' : 'text-light-primary'
              }`}
            >
              {ticketFeedback.text}
            </p>
          )}

          <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={() => onSelectRack('science')}
              className="font-label text-label-sm text-light-secondary hover:underline cursor-pointer whitespace-nowrap"
            >
              Quick Jump: Science Rack
            </button>
            <button
              type="submit"
              disabled={submittingTicket}
              className="inline-flex items-center gap-gutter-xs rounded-md bg-light-primary px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{submittingTicket ? 'Submitting...' : 'Submit Request'}</span>
            </button>
          </div>
        </form>

        {/* Persisted Support & Request Queue */}
        <div className="lg:col-span-7 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h3 className="font-headline text-headline-md text-light-on-surface">
                Patron Requests Queue
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                {tickets.length} {tickets.length === 1 ? 'request' : 'requests'} recorded in library
                session
              </p>
            </div>
            <input
              type="search"
              value={ticketQuery}
              onChange={(e) => setTicketQuery(e.target.value)}
              aria-label="Search help tickets"
              placeholder="Search requests..."
              className="w-full sm:w-56 rounded-md border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-gutter-xs" role="tablist" aria-label="Ticket status">
            {(
              [
                { id: 'all', label: `All (${tickets.length})` },
                { id: 'open', label: `Open (${openTicketCount})` },
                { id: 'resolved', label: `Resolved (${resolvedTicketCount})` },
              ] as Array<{ id: 'all' | HelpTicketStatus; label: string }>
            ).map((tab) => {
              const active = ticketStatusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTicketStatusFilter(tab.id)}
                  className={`rounded-md px-gutter-md py-gutter-xs font-label text-label-sm tabular-nums transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {filteredTickets.length === 0 ? (
            <div className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-xl text-center">
              <p className="font-body text-body-md text-light-on-surface-variant">
                {tickets.length === 0
                  ? 'No help requests logged yet. Use the form on the left to request a volume or log an inquiry.'
                  : 'No requests match the current filter.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-light-outline-variant border border-light-outline-variant rounded-lg bg-light-surface">
              {filteredTickets.map((ticket) => {
                const isBusy = busyTicketId === ticket.id;
                return (
                  <article key={ticket.id} className="p-gutter-md flex flex-col gap-gutter-xs">
                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {CATEGORY_LABELS[ticket.category]} ·{' '}
                        {ticket.priority === 'urgent' ? 'Urgent' : 'Normal'} ·{' '}
                        <span
                          className={
                            ticket.status === 'resolved'
                              ? 'text-light-secondary font-semibold'
                              : 'text-light-primary font-semibold'
                          }
                        >
                          {ticket.status === 'resolved' ? 'Resolved' : 'Open'}
                        </span>{' '}
                        · {formatTicketDate(ticket.createdAt)}
                      </span>

                      <div className="flex items-center gap-gutter-xs shrink-0">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleTicketStatus(ticket)}
                          className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-1 font-label text-label-sm text-light-on-surface hover:bg-light-surface-container disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {ticket.status === 'resolved' ? 'Reopen' : 'Mark Resolved'}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDeleteTicket(ticket.id)}
                          className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-1 font-label text-label-sm text-light-error hover:bg-light-surface-container disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    <h4 className="font-title text-title-sm text-light-on-surface">
                      {ticket.subject}
                    </h4>

                    {ticket.relatedBookTitle && (
                      <p className="font-label text-label-sm text-light-secondary">
                        Volume: {ticket.relatedBookTitle}
                      </p>
                    )}

                    <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                      {ticket.details}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
