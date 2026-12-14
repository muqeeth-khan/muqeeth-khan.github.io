import React, { useEffect, useRef, useState } from 'react';
import {
  ExternalBookInfo,
  fetchBookSpreadFromServer,
  fetchExternalBookInfo,
} from '../api/libraryClient';
import { getBookPublicationBrief } from '../data/bookPublicationData';
import { Book, getBookChapters } from '../data/libraryCatalog';
import type { QuizDifficulty } from '../data/quizBank';
import type { SavedBookNotePoint, SavedNoteCategory } from '../utils/storage';
import { BookPageContent } from './BookPageContent';

interface BookReaderModalProps {
  book: Book | null;
  currentPage: number;
  bookmarkedPage?: number;
  fontPx: number;
  zoomPct: number;
  savedPoints?: SavedBookNotePoint[];
  onClose: () => void;
  onGoToAllRacks: () => void;
  onChangePage: (newPage: number) => void;
  onAdjustFont: (delta: number) => void;
  onAdjustZoom: (delta: number) => void;
  onResetZoom: () => void;
  onToggleBookmark: (bookId: string, page: number) => void;
  onOpenQuizForBook?: (bookId: string, difficulty?: QuizDifficulty) => void;
  onAddNotebookPoint?: (
    bookId: string,
    payload: {
      text: string;
      page?: number;
      category: SavedNoteCategory;
      pinned?: boolean;
      autoSaveBook?: boolean;
    }
  ) => void;
  onOpenNotebookForBook?: (bookId: string) => void;
  onOpenConceptsForBook?: (bookId: string) => void;
}

export const BookReaderModal: React.FC<BookReaderModalProps> = ({
  book,
  currentPage,
  bookmarkedPage,
  fontPx,
  zoomPct,
  savedPoints = [],
  onClose,
  onGoToAllRacks,
  onChangePage,
  onAdjustFont,
  onAdjustZoom,
  onResetZoom,
  onToggleBookmark,
  onOpenQuizForBook,
  onAddNotebookPoint,
  onOpenNotebookForBook,
  onOpenConceptsForBook,
}) => {
  const [tocOpen, setTocOpen] = useState(false);
  const [wikiOpen, setWikiOpen] = useState(false);
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [quickPointText, setQuickPointText] = useState('');
  const [quickPointCategory, setQuickPointCategory] = useState<SavedNoteCategory>('key-point');
  const [quickPointPinned, setQuickPointPinned] = useState(false);
  const [quickPointPage, setQuickPointPage] = useState(String(currentPage));
  const [turnDirection, setTurnDirection] = useState<'next' | 'prev' | null>(null);
  const [turnKey, setTurnKey] = useState(0);
  const [jumpValue, setJumpValue] = useState(String(currentPage));
  const [externalInfo, setExternalInfo] = useState<ExternalBookInfo | null>(null);
  const turnTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    setJumpValue(String(currentPage));
    setQuickPointPage(String(currentPage));
  }, [currentPage]);

  // Fetch externally collected book metadata when opening a book
  useEffect(() => {
    if (!book) {
      setExternalInfo(null);
      return;
    }
    let cancelled = false;
    setExternalInfo(null);
    void fetchExternalBookInfo(book.id).then((info) => {
      if (!cancelled && info) {
        setExternalInfo(info);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [book]);

  useEffect(() => {
    return () => {
      if (turnTimeoutRef.current !== null) {
        window.clearTimeout(turnTimeoutRef.current);
      }
    };
  }, []);

  const triggerTurn = (targetPage: number, direction: 'next' | 'prev') => {
    if (!book) return;
    const clamped = Math.max(1, Math.min(book.pages, targetPage));
    const oddAligned = clamped % 2 === 0 ? clamped - 1 : clamped;
    setTurnDirection(direction);
    setTurnKey((k) => k + 1);
    onChangePage(oddAligned);
    void fetchBookSpreadFromServer(book.id, oddAligned).then((res) => {
      if (res?.externalInfo) {
        setExternalInfo(res.externalInfo);
      }
    });
    if (turnTimeoutRef.current !== null) {
      window.clearTimeout(turnTimeoutRef.current);
    }
    turnTimeoutRef.current = window.setTimeout(() => {
      setTurnDirection(null);
    }, 640);
  };

  useEffect(() => {
    if (!book) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && currentPage > 1) {
        e.preventDefault();
        triggerTurn(Math.max(1, currentPage - 2), 'prev');
      } else if (e.key === 'ArrowRight' && currentPage + 2 <= book.pages) {
        e.preventDefault();
        triggerTurn(currentPage + 2, 'next');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (!book) return null;

  const chapters = getBookChapters(book);
  const pubBrief = getBookPublicationBrief(book);
  const sortedAbout = externalInfo?.aboutBook || pubBrief.aboutBook;
  const sortedYear = externalInfo?.publishedYear || pubBrief.publishedYear;
  const sortedAuthor = externalInfo?.authorName || pubBrief.authorName;
  const sortedAuthorBio = externalInfo?.authorBio || pubBrief.authorNote;
  const sortedPublisher =
    externalInfo?.publishers && externalInfo.publishers.length > 0
      ? externalInfo.publishers[0]
      : pubBrief.publisher;

  const pLeft = currentPage;
  const pRight = currentPage + 1;
  const isCurrentBookmarked = bookmarkedPage === pLeft;
  const activeChapter =
    chapters.find((c) => pLeft >= c.page && pLeft <= c.endPage) || chapters[0];

  const handleJumpSubmit = (value: string) => {
    const parsed = parseInt(value, 10);
    if (!Number.isNaN(parsed)) {
      const dir = parsed >= pLeft ? 'next' : 'prev';
      triggerTurn(parsed, dir);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-book-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-0.5 sm:p-1 bg-light-on-surface/75 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-[92vw] max-w-[1080px] h-[99vh] rounded-xl border border-walnut-mid bg-walnut-deep shadow-2xl text-light-on-surface flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Reader Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-walnut-light bg-walnut-deep px-gutter-md py-1.5 text-parchment shrink-0">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              onClick={onGoToAllRacks}
              className="inline-flex items-center gap-gutter-xs rounded-md border border-parchment-edge/30 bg-walnut-mid px-gutter-md py-gutter-xs font-label text-label-sm text-parchment hover:bg-walnut-light transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                shelves
              </span>
              <span>All Racks</span>
            </button>
            <button
              type="button"
              onClick={() => setTocOpen((o) => !o)}
              className={`inline-flex items-center gap-gutter-xs rounded-md border px-gutter-md py-gutter-xs font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
                tocOpen
                  ? 'border-brass-light bg-brass-light text-walnut-deep'
                  : 'border-parchment-edge/30 bg-walnut-mid text-parchment hover:bg-walnut-light'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                toc
              </span>
              <span>Index</span>
            </button>
            <button
              type="button"
              onClick={() => setWikiOpen((o) => !o)}
              className={`inline-flex items-center gap-gutter-xs rounded-md border px-gutter-md py-gutter-xs font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
                wikiOpen
                  ? 'border-brass-light bg-brass-light text-walnut-deep'
                  : 'border-parchment-edge/30 bg-walnut-mid text-parchment hover:bg-walnut-light'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                info
              </span>
              <span>Book &amp; Wiki</span>
            </button>
            {onAddNotebookPoint && (
              <button
                type="button"
                onClick={() => setNotebookOpen((o) => !o)}
                className={`inline-flex items-center gap-gutter-xs rounded-md border px-gutter-md py-gutter-xs font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
                  notebookOpen
                    ? 'border-brass-light bg-brass-light text-walnut-deep'
                    : 'border-parchment-edge/30 bg-walnut-mid text-parchment hover:bg-walnut-light'
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  edit_note
                </span>
                <span>
                  Notebook{savedPoints.length > 0 ? ` (${savedPoints.length})` : ''}
                </span>
              </button>
            )}
            <div className="min-w-0">
              <h2 id="reader-book-title" className="font-headline text-title-md text-parchment truncate">
                {book.title}
              </h2>
              <p className="font-label text-label-sm text-parchment-edge truncate">
                {sortedAuthor} · Published {sortedYear} · {activeChapter.title} · Rack{' '}
                {book.rackCode}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            {/* Font Size Controls */}
            <div
              className="flex items-center gap-1 rounded-md border border-parchment-edge/25 bg-walnut-mid px-gutter-xs py-0.5"
              role="group"
              aria-label="Font size"
            >
              <button
                type="button"
                onClick={() => onAdjustFont(-2)}
                aria-label="Decrease font size"
                className="rounded px-1.5 py-0.5 font-label text-label-sm text-parchment hover:bg-walnut-light cursor-pointer"
              >
                A-
              </button>
              <span className="font-mono text-mono-sm tabular-nums text-parchment-edge px-1">
                {fontPx}px
              </span>
              <button
                type="button"
                onClick={() => onAdjustFont(2)}
                aria-label="Increase font size"
                className="rounded px-1.5 py-0.5 font-label text-label-sm text-parchment hover:bg-walnut-light cursor-pointer"
              >
                A+
              </button>
            </div>

            {/* Zoom Controls */}
            <div
              className="flex items-center gap-1 rounded-md border border-parchment-edge/25 bg-walnut-mid px-gutter-xs py-0.5"
              role="group"
              aria-label="Page zoom"
            >
              <button
                type="button"
                onClick={() => onAdjustZoom(-15)}
                aria-label="Zoom out"
                className="inline-flex items-center justify-center rounded px-1 py-0.5 text-parchment hover:bg-walnut-light cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  zoom_out
                </span>
              </button>
              <button
                type="button"
                onClick={onResetZoom}
                title="Reset zoom to 100%"
                className="font-mono text-mono-sm tabular-nums text-parchment-edge px-1 hover:text-parchment cursor-pointer"
              >
                {zoomPct}%
              </button>
              <button
                type="button"
                onClick={() => onAdjustZoom(15)}
                aria-label="Zoom in"
                className="inline-flex items-center justify-center rounded px-1 py-0.5 text-parchment hover:bg-walnut-light cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  zoom_in
                </span>
              </button>
            </div>

            {/* Page Jump */}
            <div className="flex items-center gap-gutter-xs rounded-md bg-walnut-mid px-gutter-sm py-gutter-xs">
              <label htmlFor="reader-jump-input" className="font-label text-label-sm text-parchment-edge">
                Page
              </label>
              <input
                id="reader-jump-input"
                type="number"
                min={1}
                max={book.pages}
                value={jumpValue}
                onChange={(e) => setJumpValue(e.target.value)}
                onBlur={(e) => handleJumpSubmit(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleJumpSubmit(jumpValue);
                  }
                }}
                className="w-16 rounded border border-parchment-edge/30 bg-walnut-deep px-gutter-xs py-0.5 font-mono text-mono-sm tabular-nums text-parchment text-center"
              />
              <span className="font-mono text-mono-sm tabular-nums text-parchment-edge">
                / {book.pages}
              </span>
            </div>

            {/* Bookmark Toggle */}
            <button
              type="button"
              onClick={() => onToggleBookmark(book.id, pLeft)}
              className={`inline-flex items-center gap-gutter-xs rounded-md border px-gutter-md py-gutter-xs font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
                isCurrentBookmarked
                  ? 'border-brass-light bg-brass-light text-walnut-deep'
                  : 'border-parchment-edge/30 bg-walnut-mid text-parchment hover:bg-walnut-light'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {isCurrentBookmarked ? 'bookmark_added' : 'bookmark_add'}
              </span>
              <span>
                {isCurrentBookmarked
                  ? `Bookmarked p. ${bookmarkedPage}`
                  : bookmarkedPage
                    ? `Bookmark (Saved p. ${bookmarkedPage})`
                    : 'Bookmark'}
              </span>
            </button>

            {onOpenQuizForBook && (
              <button
                type="button"
                onClick={() => onOpenQuizForBook(book.id)}
                className="inline-flex items-center gap-gutter-xs rounded-md border border-brass/50 bg-walnut-mid px-gutter-md py-gutter-xs font-label text-label-sm text-brass-light hover:bg-walnut-light transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  quiz
                </span>
                <span>Quiz &amp; AI</span>
              </button>
            )}
            {onOpenConceptsForBook && (
              <button
                type="button"
                onClick={() => onOpenConceptsForBook(book.id)}
                className="inline-flex items-center gap-gutter-xs rounded-md border border-brass/50 bg-walnut-mid px-gutter-md py-gutter-xs font-label text-label-sm text-brass-light hover:bg-walnut-light transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  smart_display
                </span>
                <span>Concept Video</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close reader"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-walnut-mid text-parchment hover:bg-walnut-light cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </header>

        {/* Open Book Spread Stage (Tall vertical page proportions) */}
        <div className="book-cinema-desk relative flex flex-1 min-h-0 flex-col lg:flex-row px-gutter-md lg:px-gutter-lg py-gutter-sm gap-gutter-md items-stretch overflow-y-auto">
          {tocOpen && (
            <aside className="w-full lg:w-64 shrink-0 rounded-lg border border-parchment-edge bg-parchment p-gutter-md text-light-on-surface shadow-inner overflow-y-auto">
              <h3 className="font-headline text-title-md text-light-on-surface mb-gutter-sm">
                Chapters &amp; Index
              </h3>
              <div className="flex flex-col gap-1">
                {chapters.map((ch) => {
                  const isCurrentCh = pLeft >= ch.page && pLeft <= ch.endPage;
                  return (
                    <button
                      key={ch.title}
                      type="button"
                      onClick={() => triggerTurn(ch.page, ch.page >= pLeft ? 'next' : 'prev')}
                      className={`flex items-center justify-between rounded px-gutter-sm py-gutter-xs text-left transition-colors cursor-pointer ${
                        isCurrentCh
                          ? 'bg-light-surface-variant text-light-primary font-semibold'
                          : 'hover:bg-parchment-edge/60'
                      }`}
                    >
                      <span className="font-body text-body-md text-light-on-surface truncate">
                        {ch.title}
                      </span>
                      <span className="font-mono text-mono-sm tabular-nums text-light-primary shrink-0 ml-2">
                        {ch.page === ch.endPage ? `p.${ch.page}` : `${ch.page}–${ch.endPage}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </aside>
          )}

          {wikiOpen && (
            <aside className="w-full lg:w-72 shrink-0 rounded-lg border border-parchment-edge bg-parchment p-gutter-md text-light-on-surface shadow-inner overflow-y-auto flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-2 border-b border-parchment-edge pb-gutter-xs">
                <h3 className="font-headline text-title-md text-light-on-surface">
                  Book &amp; Wikipedia Brief
                </h3>
                <span className="font-mono text-mono-sm text-light-secondary">
                  {externalInfo?.source || 'Archive'}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-mono text-mono-sm uppercase tracking-wider text-light-primary">
                  1. About This Book
                </span>
                <p className="font-body text-body-md text-light-on-surface leading-relaxed">
                  {sortedAbout}
                </p>
              </div>

              <div className="flex flex-col gap-0.5 border-t border-parchment-edge pt-gutter-xs">
                <span className="font-mono text-mono-sm uppercase tracking-wider text-light-primary">
                  2. Published Year
                </span>
                <p className="font-body text-body-md font-semibold text-light-on-surface tabular-nums">
                  {sortedYear}
                </p>
                {sortedPublisher && (
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    Publisher: {sortedPublisher}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-0.5 border-t border-parchment-edge pt-gutter-xs">
                <span className="font-mono text-mono-sm uppercase tracking-wider text-light-primary">
                  3. Author
                </span>
                <p className="font-body text-body-md font-semibold text-light-on-surface">
                  {sortedAuthor}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                  {sortedAuthorBio}
                </p>
              </div>

              {(externalInfo?.wikipediaUrl ||
                externalInfo?.authorWikipediaUrl ||
                externalInfo?.openLibraryUrl) && (
                <div className="flex flex-wrap gap-gutter-sm border-t border-parchment-edge pt-gutter-xs">
                  {externalInfo.wikipediaUrl && (
                    <a
                      href={externalInfo.wikipediaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-label text-label-sm text-light-primary underline hover:text-light-primary-container"
                    >
                      Book on Wikipedia
                    </a>
                  )}
                  {externalInfo.authorWikipediaUrl && (
                    <a
                      href={externalInfo.authorWikipediaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-label text-label-sm text-light-primary underline hover:text-light-primary-container"
                    >
                      Author on Wikipedia
                    </a>
                  )}
                  {externalInfo.openLibraryUrl && (
                    <a
                      href={externalInfo.openLibraryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-label text-label-sm text-light-primary underline hover:text-light-primary-container"
                    >
                      Open Library
                    </a>
                  )}
                </div>
              )}
              {onOpenQuizForBook && (
                <div className="flex flex-col gap-1.5 border-t border-parchment-edge pt-gutter-xs">
                  <span className="font-mono text-mono-sm uppercase tracking-wider text-light-primary">
                    Extended Book Quiz Levels
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['easy', 'medium', 'hard'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => onOpenQuizForBook(book.id, lvl)}
                        className={`rounded py-1 px-2 font-label text-label-sm capitalize cursor-pointer ${
                          lvl === 'easy'
                            ? 'border border-emerald-700/35 bg-emerald-50 text-emerald-950 hover:bg-emerald-100'
                            : lvl === 'medium'
                              ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                              : 'bg-walnut-deep text-brass-light hover:bg-walnut-mid'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          )}

          {notebookOpen && onAddNotebookPoint && (
            <aside className="w-full lg:w-80 shrink-0 rounded-lg border border-parchment-edge bg-parchment p-gutter-md text-light-on-surface shadow-inner overflow-y-auto flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-2 border-b border-parchment-edge pb-gutter-xs">
                <div>
                  <h3 className="font-headline text-title-md text-light-on-surface">
                    Book Notebook
                  </h3>
                  <p className="font-mono text-[11px] text-light-secondary">
                    Saves points to this volume&apos;s notebook
                  </p>
                </div>
                {onOpenNotebookForBook && (
                  <button
                    type="button"
                    onClick={() => onOpenNotebookForBook(book.id)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1 font-label text-label-sm text-light-primary hover:bg-light-surface-container cursor-pointer whitespace-nowrap"
                  >
                    Open Full
                  </button>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const trimmed = quickPointText.trim();
                  if (!trimmed) return;
                  const parsedPg = parseInt(quickPointPage, 10);
                  onAddNotebookPoint(book.id, {
                    text: trimmed,
                    page:
                      !Number.isNaN(parsedPg) && parsedPg >= 1 && parsedPg <= book.pages
                        ? parsedPg
                        : pLeft,
                    category: quickPointCategory,
                    pinned: quickPointPinned,
                    autoSaveBook: true,
                  });
                  setQuickPointText('');
                  setQuickPointPinned(false);
                }}
                className="flex flex-col gap-2 rounded-md border border-parchment-edge bg-light-surface-container-lowest p-2.5"
              >
                <label htmlFor="reader-quick-point" className="font-label text-label-sm text-light-on-surface">
                  Note Important Point
                </label>
                <textarea
                  id="reader-quick-point"
                  rows={3}
                  value={quickPointText}
                  onChange={(e) => setQuickPointText(e.target.value)}
                  placeholder="Write down a definition, theorem, quote, or exam takeaway..."
                  className="w-full rounded border border-parchment-edge bg-parchment/40 px-2.5 py-1.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    aria-label="Note category"
                    value={quickPointCategory}
                    onChange={(e) => setQuickPointCategory(e.target.value as SavedNoteCategory)}
                    className="rounded border border-parchment-edge bg-parchment/50 px-2 py-1 font-label text-label-sm text-light-on-surface"
                  >
                    <option value="key-point">Key Point</option>
                    <option value="formula">Formula / Rule</option>
                    <option value="quote">Quote</option>
                    <option value="exam-tip">Exam Tip</option>
                  </select>
                  <div className="flex items-center gap-1 rounded border border-parchment-edge bg-parchment/50 px-2 py-1">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">p.</span>
                    <input
                      type="number"
                      min={1}
                      max={book.pages}
                      aria-label="Reference page"
                      value={quickPointPage}
                      onChange={(e) => setQuickPointPage(e.target.value)}
                      className="w-full bg-transparent font-mono text-mono-sm tabular-nums text-light-on-surface focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setQuickPointPinned((p) => !p)}
                    className={`inline-flex items-center gap-1 rounded border px-2 py-1 font-label text-label-sm cursor-pointer ${
                      quickPointPinned
                        ? 'border-brass bg-brass-light text-walnut-deep'
                        : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant'
                    }`}
                  >
                    <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                      push_pin
                    </span>
                    <span>{quickPointPinned ? 'Pinned' : 'Pin'}</span>
                  </button>
                  <button
                    type="submit"
                    disabled={!quickPointText.trim()}
                    className="rounded-md bg-light-primary px-3 py-1 font-label text-label-sm text-light-on-primary hover:bg-light-primary-container disabled:opacity-45 cursor-pointer"
                  >
                    Add Point
                  </button>
                </div>
              </form>

              <div className="flex flex-col gap-2 pt-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary">
                    Recorded Points ({savedPoints.length})
                  </span>
                </div>
                {savedPoints.length === 0 ? (
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    No important points recorded for this book yet. Adding one saves this volume to
                    My Shelf automatically.
                  </p>
                ) : (
                  savedPoints.map((pt) => (
                    <div
                      key={pt.id}
                      className="rounded-md border border-parchment-edge bg-light-surface-container-lowest p-2.5 flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-light-primary">
                          {pt.category.replace('-', ' ')}
                          {pt.pinned ? ' · PINNED' : ''}
                        </span>
                        {typeof pt.page === 'number' && (
                          <button
                            type="button"
                            onClick={() => triggerTurn(pt.page!, pt.page! >= pLeft ? 'next' : 'prev')}
                            className="font-mono text-[11px] text-light-secondary underline cursor-pointer"
                          >
                            p. {pt.page}
                          </button>
                        )}
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface leading-snug">
                        {pt.text}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </aside>
          )}

          {/* Two-Page Animated Book Spread */}
          <div className="flex-1 min-h-0 overflow-y-auto rounded-lg p-1">
            <div className="book-hardcover w-full">
              <div
                style={
                  {
                    '--reader-font-size': `${fontPx}px`,
                    zoom: `${zoomPct}%`,
                  } as React.CSSProperties
                }
                className="book-stage reader-spread-text grid grid-cols-1 md:grid-cols-2 rounded-lg overflow-hidden shadow-2xl border border-walnut-deep bg-parchment-edge"
              >
                <div className="book-spine-gutter hidden md:block" />

                {turnDirection && (
                  <div
                    key={`leaf-${turnKey}`}
                    className={`page-leaf-overlay hidden md:block ${
                      turnDirection === 'next' ? 'page-leaf-next' : 'page-leaf-prev'
                    }`}
                  />
                )}

                {/* Left Page */}
                <div
                  key={`left-${pLeft}-${turnDirection === 'prev' ? turnKey : 'idle'}`}
                  className={`page-sheet bg-parchment px-gutter-lg lg:px-gutter-xl py-gutter-xl border-b md:border-b-0 md:border-r border-parchment-edge min-h-[920px] lg:min-h-[1120px] flex flex-col justify-between text-light-on-surface ${
                    turnDirection === 'prev' ? 'page-flip-prev' : ''
                  }`}
                >
                  <BookPageContent
                    book={book}
                    pageNum={pLeft}
                    externalInfo={externalInfo}
                    onJumpToPage={(pg) => triggerTurn(pg, pg >= pLeft ? 'next' : 'prev')}
                  />
                </div>

                {/* Right Page */}
                <div
                  key={`right-${pRight}-${turnDirection === 'next' ? turnKey : 'idle'}`}
                  className={`page-sheet bg-parchment px-gutter-lg lg:px-gutter-xl py-gutter-xl min-h-[920px] lg:min-h-[1120px] flex flex-col justify-between text-light-on-surface ${
                    turnDirection === 'next' ? 'page-flip-next' : ''
                  }`}
                >
                  <BookPageContent
                    book={book}
                    pageNum={pRight}
                    externalInfo={externalInfo}
                    onJumpToPage={(pg) => triggerTurn(pg, pg >= pLeft ? 'next' : 'prev')}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Page Turn Controls Footer */}
        <footer className="flex items-center justify-between gap-gutter-md border-t border-walnut-light bg-walnut-deep px-gutter-md py-1.5 text-parchment shrink-0">
          <button
            type="button"
            disabled={pLeft <= 1}
            onClick={() => triggerTurn(Math.max(1, pLeft - 2), 'prev')}
            className="inline-flex items-center gap-gutter-sm rounded-md border border-parchment-edge/40 bg-walnut-mid px-gutter-lg py-gutter-sm font-label text-label-lg text-parchment hover:bg-walnut-light disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chevron_left
            </span>
            <span>Previous Page</span>
          </button>

          <div className="flex items-center gap-gutter-md">
            <span className="font-mono text-mono-sm tabular-nums text-parchment-edge">
              {pRight <= book.pages
                ? `Pages ${pLeft} – ${pRight} of ${book.pages}`
                : `Page ${pLeft} of ${book.pages}`}
            </span>
          </div>

          <button
            type="button"
            disabled={pLeft + 2 > book.pages}
            onClick={() => triggerTurn(pLeft + 2, 'next')}
            className="inline-flex items-center gap-gutter-sm rounded-md bg-brass-light px-gutter-lg py-gutter-sm font-label text-label-lg text-walnut-deep hover:bg-brass disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            <span>Turn Page</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </footer>
      </div>
    </div>
  );
};
