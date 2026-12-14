import React, { useEffect, useMemo, useState } from 'react';
import { getBookPublicationBrief } from '../data/bookPublicationData';
import { ALL_BOOKS, type Book } from '../data/libraryCatalog';
import type { QuizDifficulty } from '../data/quizBank';
import type { SavedBookNotePoint, SavedNoteCategory } from '../utils/storage';

interface SavedBooksNotebookProps {
  myShelfIds: string[];
  notesMap: Record<string, string>;
  savedNotebooks: Record<string, SavedBookNotePoint[]>;
  progressMap: Record<string, number>;
  initialBookId?: string | null;
  onAddPoint: (
    bookId: string,
    payload: {
      text: string;
      page?: number;
      category: SavedNoteCategory;
      pinned?: boolean;
      autoSaveBook?: boolean;
    }
  ) => void;
  onUpdatePoint: (
    bookId: string,
    pointId: string,
    patch: Partial<Pick<SavedBookNotePoint, 'text' | 'page' | 'category' | 'pinned'>>
  ) => void;
  onDeletePoint: (bookId: string, pointId: string) => void;
  onUpdateLongNote: (bookId: string, note: string) => void;
  onToggleShelf: (bookId: string) => void;
  onOpenReader: (bookId: string, page?: number) => void;
  onOpenQuizForBook: (bookId: string, difficulty?: QuizDifficulty) => void;
}

const NOTE_CATEGORIES: Array<{ value: SavedNoteCategory; label: string; badgeClass: string }> = [
  {
    value: 'key-point',
    label: 'Key Point',
    badgeClass: 'border-light-primary/35 bg-light-surface-variant text-light-primary',
  },
  {
    value: 'formula',
    label: 'Formula / Rule',
    badgeClass: 'border-brass/60 bg-parchment-deep/40 text-walnut-deep',
  },
  {
    value: 'quote',
    label: 'Quote',
    badgeClass: 'border-amber-700/35 bg-amber-50 text-amber-950',
  },
  {
    value: 'exam-tip',
    label: 'Exam / Revision',
    badgeClass: 'border-emerald-700/35 bg-emerald-50 text-emerald-950',
  },
];

function getCategoryMeta(cat: SavedNoteCategory) {
  return NOTE_CATEGORIES.find((c) => c.value === cat) || NOTE_CATEGORIES[0];
}

export const SavedBooksNotebook: React.FC<SavedBooksNotebookProps> = ({
  myShelfIds,
  notesMap,
  savedNotebooks,
  progressMap,
  initialBookId,
  onAddPoint,
  onUpdatePoint,
  onDeletePoint,
  onUpdateLongNote,
  onToggleShelf,
  onOpenReader,
  onOpenQuizForBook,
}) => {
  const savedBooks = useMemo<Book[]>(() => {
    const idSet = new Set(myShelfIds);
    return ALL_BOOKS.filter((b) => idSet.has(b.id));
  }, [myShelfIds]);

  const [selectedBookId, setSelectedBookId] = useState<string>(() => {
    if (initialBookId && myShelfIds.includes(initialBookId)) return initialBookId;
    return myShelfIds[0] || ALL_BOOKS[0]?.id || '';
  });

  const [sidebarSearch, setSidebarSearch] = useState('');
  const [quickAddBookId, setQuickAddBookId] = useState<string>(() => {
    const unsaved = ALL_BOOKS.find((b) => !myShelfIds.includes(b.id));
    return unsaved?.id || ALL_BOOKS[0]?.id || '';
  });

  // New important point composer state
  const [newPointText, setNewPointText] = useState('');
  const [newPointPage, setNewPointPage] = useState('');
  const [newPointCategory, setNewPointCategory] = useState<SavedNoteCategory>('key-point');
  const [newPointPinned, setNewPointPinned] = useState(false);

  // Filtering & inline editing inside active notebook
  const [pointFilter, setPointFilter] = useState<'all' | 'pinned'>('all');
  const [pointSearch, setPointSearch] = useState('');
  const [editingPointId, setEditingPointId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [editPage, setEditPage] = useState('');
  const [editCategory, setEditCategory] = useState<SavedNoteCategory>('key-point');
  const [copiedBanner, setCopiedBanner] = useState(false);

  useEffect(() => {
    if (initialBookId && myShelfIds.includes(initialBookId)) {
      setSelectedBookId(initialBookId);
    }
  }, [initialBookId, myShelfIds]);

  useEffect(() => {
    if (savedBooks.length > 0 && !savedBooks.some((b) => b.id === selectedBookId)) {
      setSelectedBookId(savedBooks[0].id);
    }
  }, [savedBooks, selectedBookId]);

  const filteredSavedBooks = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    if (!q) return savedBooks;
    return savedBooks.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.rackName.toLowerCase().includes(q)
    );
  }, [savedBooks, sidebarSearch]);

  const unsavedBooks = useMemo(() => {
    const savedSet = new Set(myShelfIds);
    return ALL_BOOKS.filter((b) => !savedSet.has(b.id));
  }, [myShelfIds]);

  useEffect(() => {
    if (unsavedBooks.length > 0 && !unsavedBooks.some((b) => b.id === quickAddBookId)) {
      setQuickAddBookId(unsavedBooks[0].id);
    }
  }, [unsavedBooks, quickAddBookId]);

  const activeBook = useMemo(
    () => savedBooks.find((b) => b.id === selectedBookId) || savedBooks[0] || null,
    [savedBooks, selectedBookId]
  );

  const totalPointsAcrossSaved = useMemo(
    () =>
      savedBooks.reduce(
        (sum, b) => sum + (savedNotebooks[b.id]?.length || 0),
        0
      ),
    [savedBooks, savedNotebooks]
  );

  const totalPinnedAcrossSaved = useMemo(
    () =>
      savedBooks.reduce(
        (sum, b) => sum + (savedNotebooks[b.id]?.filter((p) => p.pinned).length || 0),
        0
      ),
    [savedBooks, savedNotebooks]
  );

  const activePoints = useMemo(() => {
    if (!activeBook) return [];
    const list = savedNotebooks[activeBook.id] || [];
    const q = pointSearch.trim().toLowerCase();
    return list.filter((pt) => {
      if (pointFilter === 'pinned' && !pt.pinned) return false;
      if (q && !pt.text.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [activeBook, savedNotebooks, pointFilter, pointSearch]);

  const handleAddPointSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBook) return;
    const trimmed = newPointText.trim();
    if (!trimmed) return;
    const parsedPage = parseInt(newPointPage, 10);
    onAddPoint(activeBook.id, {
      text: trimmed,
      page: !Number.isNaN(parsedPage) && parsedPage >= 1 ? parsedPage : undefined,
      category: newPointCategory,
      pinned: newPointPinned,
      autoSaveBook: true,
    });
    setNewPointText('');
    setNewPointPage('');
    setNewPointPinned(false);
  };

  const handleStartEdit = (pt: SavedBookNotePoint) => {
    setEditingPointId(pt.id);
    setEditText(pt.text);
    setEditPage(pt.page ? String(pt.page) : '');
    setEditCategory(pt.category);
  };

  const handleSaveEdit = (pointId: string) => {
    if (!activeBook) return;
    const trimmed = editText.trim();
    if (!trimmed) return;
    const parsedPage = parseInt(editPage, 10);
    onUpdatePoint(activeBook.id, pointId, {
      text: trimmed,
      category: editCategory,
      page: !Number.isNaN(parsedPage) && parsedPage >= 1 ? parsedPage : undefined,
    });
    setEditingPointId(null);
  };

  const handleCopyBookNotes = async () => {
    if (!activeBook) return;
    const brief = getBookPublicationBrief(activeBook);
    const points = savedNotebooks[activeBook.id] || [];
    const longNote = (notesMap[activeBook.id] || '').trim();

    const lines = [
      `${activeBook.title} — ${activeBook.author} (${brief.publishedYear})`,
      `Rack ${activeBook.rackCode}: ${activeBook.rackName}`,
      '',
      'IMPORTANT POINTS:',
      ...(points.length > 0
        ? points.map(
            (pt, idx) =>
              `${idx + 1}. [${getCategoryMeta(pt.category).label}${pt.page ? ` · p.${pt.page}` : ''}${pt.pinned ? ' · PINNED' : ''}] ${pt.text}`
          )
        : ['(No bullet points recorded yet)']),
      '',
      'SUMMARY & REVISION NOTES:',
      longNote || '(None)',
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedBanner(true);
      window.setTimeout(() => setCopiedBanner(false), 2200);
    } catch {
      // Ignore clipboard permission denials cleanly
    }
  };

  const handleSaveAnotherBook = () => {
    if (!quickAddBookId) return;
    if (!myShelfIds.includes(quickAddBookId)) {
      onToggleShelf(quickAddBookId);
    }
    setSelectedBookId(quickAddBookId);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Notebook Banner Header */}
      <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
        <div>
          <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary">
            Dedicated Study &amp; Revision Journal
          </span>
          <h2 className="font-headline text-headline-lg text-light-on-surface mt-0.5">
            Saved Books Separate Notebook
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Each saved book gets its own dedicated notebook to jot down important points, formulas, page quotes, and long-form revision summaries.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-gutter-sm shrink-0">
          <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm text-center">
            <span className="block font-mono text-title-lg font-bold text-light-on-surface tabular-nums">
              {savedBooks.length}
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Saved Books
            </span>
          </div>
          <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm text-center">
            <span className="block font-mono text-title-lg font-bold text-light-primary tabular-nums">
              {totalPointsAcrossSaved}
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Key Points
            </span>
          </div>
          <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm text-center">
            <span className="block font-mono text-title-lg font-bold text-light-secondary tabular-nums">
              {totalPinnedAcrossSaved}
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Pinned
            </span>
          </div>
        </div>
      </section>

      {/* Main Two-Column Notebook Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left Column: Saved Books Index & Add Book to Notebook */}
        <aside className="lg:col-span-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div>
            <h3 className="font-headline text-title-lg text-light-on-surface">
              Your Saved Books ({savedBooks.length})
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Pick a saved volume to open its separate notebook.
            </p>
          </div>

          <input
            type="search"
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
            aria-label="Filter saved books in notebook"
            placeholder="Filter saved titles or authors..."
            className="w-full rounded-md border border-light-outline-variant bg-parchment px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary"
          />

          <div className="flex flex-col gap-2 max-h-[420px] overflow-y-auto pr-1">
            {filteredSavedBooks.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant py-gutter-md text-center">
                {savedBooks.length === 0
                  ? 'No saved books yet. Add any volume below to start its notebook.'
                  : 'No saved books matched your filter.'}
              </p>
            ) : (
              filteredSavedBooks.map((book) => {
                const isSelected = activeBook?.id === book.id;
                const ptsCount = savedNotebooks[book.id]?.length || 0;
                const hasSummary = Boolean((notesMap[book.id] || '').trim());
                return (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => {
                      setSelectedBookId(book.id);
                      setEditingPointId(null);
                    }}
                    className={`rounded-lg border p-gutter-sm text-left transition-colors cursor-pointer flex items-start gap-gutter-sm ${
                      isSelected
                        ? 'border-light-primary bg-light-surface-variant/70 shadow-sm'
                        : 'border-light-outline-variant bg-parchment/60 hover:bg-parchment'
                    }`}
                  >
                    <div
                      style={{ backgroundColor: book.color }}
                      className="h-12 w-3 shrink-0 rounded-xs border border-walnut-deep mt-0.5"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] uppercase text-light-secondary">
                          Rack {book.rackCode}
                        </span>
                        <span className="font-mono text-[11px] text-light-primary tabular-nums">
                          {ptsCount} {ptsCount === 1 ? 'pt' : 'pts'}
                          {hasSummary ? ' · Note' : ''}
                        </span>
                      </div>
                      <h4 className="font-headline text-title-sm text-light-on-surface truncate">
                        {book.title}
                      </h4>
                      <p className="font-body text-[12px] text-light-on-surface-variant truncate">
                        {book.author}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Quick Save Any Book from Library */}
          {unsavedBooks.length > 0 && (
            <div className="border-t border-light-outline-variant pt-gutter-md flex flex-col gap-2">
              <label
                htmlFor="notebook-add-book-select"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                Save Another Book &amp; Open Notebook
              </label>
              <select
                id="notebook-add-book-select"
                value={quickAddBookId}
                onChange={(e) => setQuickAddBookId(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs font-body text-body-sm text-light-on-surface focus:outline-none focus:border-light-primary"
              >
                {unsavedBooks.map((b) => (
                  <option key={b.id} value={b.id}>
                    [Rack {b.rackCode}] {b.title} — {b.author}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleSaveAnotherBook}
                className="inline-flex items-center justify-center gap-1.5 rounded-md bg-walnut-deep px-gutter-md py-gutter-xs font-label text-label-sm text-brass-light hover:bg-walnut-mid cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  bookmark_add
                </span>
                <span>Save Book to Notebook</span>
              </button>
            </div>
          )}
        </aside>

        {/* Right Column: Active Saved Book's Parchment Notebook */}
        <section className="lg:col-span-8 flex flex-col gap-gutter-lg">
          {!activeBook ? (
            <div className="rounded-xl border border-light-outline-variant bg-parchment p-gutter-xl text-center">
              <h3 className="font-headline text-headline-md text-light-on-surface">
                Select or Save a Book to Begin Writing Notes
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Use the selector on the left or save any book from the racks to keep a dedicated notebook for it.
              </p>
            </div>
          ) : (
            (() => {
              const brief = getBookPublicationBrief(activeBook);
              const savedPg = progressMap[activeBook.id] || 1;
              const bookPoints = savedNotebooks[activeBook.id] || [];
              const summaryText = notesMap[activeBook.id] || '';

              return (
                <>
                  {/* Book Notebook Header Card */}
                  <div className="rounded-xl border border-brass/50 bg-walnut-deep text-parchment p-gutter-lg shadow-md flex flex-col gap-gutter-md">
                    <div className="flex flex-wrap items-start justify-between gap-gutter-md">
                      <div className="min-w-0 flex-1">
                        <span className="font-mono text-mono-sm uppercase tracking-wider text-brass-light">
                          Saved Book Notebook · Rack {activeBook.rackCode} ({activeBook.rackName}) · Published {brief.publishedYear}
                        </span>
                        <h3 className="font-headline text-headline-md text-parchment mt-0.5">
                          {activeBook.title}
                        </h3>
                        <p className="font-body text-body-md text-parchment-edge">
                          {activeBook.author} · {activeBook.pages} pages · {bookPoints.length}{' '}
                          important {bookPoints.length === 1 ? 'point' : 'points'} noted
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenReader(activeBook.id, savedPg)}
                          className="inline-flex items-center gap-1 rounded-md bg-brass-light px-gutter-md py-gutter-xs font-label text-label-sm text-walnut-deep hover:bg-brass cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                            menu_book
                          </span>
                          <span>{savedPg > 1 ? `Read p. ${savedPg}` : 'Read Book'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenQuizForBook(activeBook.id, 'medium')}
                          className="inline-flex items-center gap-1 rounded-md border border-brass-light/50 bg-walnut-mid px-gutter-md py-gutter-xs font-label text-label-sm text-parchment hover:bg-walnut-light cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                            quiz
                          </span>
                          <span>Book Quiz</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleCopyBookNotes()}
                          className="inline-flex items-center gap-1 rounded-md border border-parchment-edge/30 bg-walnut-mid px-gutter-md py-gutter-xs font-label text-label-sm text-parchment hover:bg-walnut-light cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                            {copiedBanner ? 'check' : 'content_copy'}
                          </span>
                          <span>{copiedBanner ? 'Copied!' : 'Copy Notes'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleShelf(activeBook.id)}
                          title="Remove book from My Shelf"
                          className="inline-flex items-center gap-1 rounded-md border border-parchment-edge/30 bg-walnut-mid px-gutter-sm py-gutter-xs font-label text-label-sm text-parchment-edge hover:text-parchment hover:bg-walnut-light cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                            bookmark_remove
                          </span>
                          <span>Unsave</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Section A: Record New Important Point */}
                  <form
                    onSubmit={handleAddPointSubmit}
                    className="rounded-xl border border-parchment-edge bg-parchment p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="font-headline text-title-lg text-light-on-surface">
                          Note Down an Important Point
                        </h4>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          Capture key concepts, formulas, quotes, or exam reminders with optional page numbers.
                        </p>
                      </div>
                      <label className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newPointPinned}
                          onChange={(e) => setNewPointPinned(e.target.checked)}
                          className="rounded border-light-outline"
                        />
                        <span>Pin as Priority Point</span>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-gutter-sm">
                      <div className="sm:col-span-5 flex flex-col gap-1">
                        <label
                          htmlFor="nb-point-category"
                          className="font-label text-label-sm text-light-on-surface-variant"
                        >
                          Point Type
                        </label>
                        <select
                          id="nb-point-category"
                          value={newPointCategory}
                          onChange={(e) => setNewPointCategory(e.target.value as SavedNoteCategory)}
                          className="rounded-md border border-parchment-edge bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                        >
                          {NOTE_CATEGORIES.map((cat) => (
                            <option key={cat.value} value={cat.value}>
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-3 flex flex-col gap-1">
                        <label
                          htmlFor="nb-point-page"
                          className="font-label text-label-sm text-light-on-surface-variant"
                        >
                          Page Ref (Optional)
                        </label>
                        <input
                          id="nb-point-page"
                          type="number"
                          min={1}
                          max={activeBook.pages}
                          value={newPointPage}
                          onChange={(e) => setNewPointPage(e.target.value)}
                          placeholder={`1–${activeBook.pages}`}
                          className="rounded-md border border-parchment-edge bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                        />
                      </div>

                      <div className="sm:col-span-4 flex items-end">
                        <button
                          type="submit"
                          disabled={!newPointText.trim()}
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-light-primary px-gutter-md py-gutter-xs font-label text-label-lg text-light-on-primary hover:bg-light-primary-container disabled:opacity-50 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            add_notes
                          </span>
                          <span>Add to Notebook</span>
                        </button>
                      </div>
                    </div>

                    <textarea
                      rows={3}
                      value={newPointText}
                      onChange={(e) => setNewPointText(e.target.value)}
                      onKeyDown={(e) => {
                        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                          e.preventDefault();
                          handleAddPointSubmit(e);
                        }
                      }}
                      placeholder={`Write an important point from "${activeBook.title}"...`}
                      className="w-full rounded-md border border-parchment-edge bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary"
                    />
                  </form>

                  {/* Section B: Saved Important Points List */}
                  <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
                      <div className="flex items-center gap-2">
                        <h4 className="font-headline text-title-lg text-light-on-surface">
                          Recorded Important Points ({bookPoints.length})
                        </h4>
                        <div className="inline-flex rounded-md border border-light-outline-variant bg-light-surface-container-low p-0.5">
                          <button
                            type="button"
                            onClick={() => setPointFilter('all')}
                            className={`rounded px-2.5 py-0.5 font-label text-label-sm cursor-pointer ${
                              pointFilter === 'all'
                                ? 'bg-light-primary text-light-on-primary'
                                : 'text-light-on-surface'
                            }`}
                          >
                            All
                          </button>
                          <button
                            type="button"
                            onClick={() => setPointFilter('pinned')}
                            className={`rounded px-2.5 py-0.5 font-label text-label-sm cursor-pointer ${
                              pointFilter === 'pinned'
                                ? 'bg-light-primary text-light-on-primary'
                                : 'text-light-on-surface'
                            }`}
                          >
                            Pinned
                          </button>
                        </div>
                      </div>

                      {bookPoints.length > 2 && (
                        <input
                          type="search"
                          value={pointSearch}
                          onChange={(e) => setPointSearch(e.target.value)}
                          placeholder="Search notes in this book..."
                          className="rounded-md border border-light-outline-variant bg-parchment px-gutter-sm py-1 font-body text-body-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                        />
                      )}
                    </div>

                    {activePoints.length === 0 ? (
                      <p className="font-body text-body-md text-light-on-surface-variant py-gutter-md text-center">
                        {bookPoints.length === 0
                          ? 'No important points noted yet for this book. Use the composer above to record your first key takeaway.'
                          : 'No points match the current filter.'}
                      </p>
                    ) : (
                      <div className="flex flex-col gap-gutter-sm">
                        {activePoints.map((pt) => {
                          const catMeta = getCategoryMeta(pt.category);
                          const isEditing = editingPointId === pt.id;

                          return (
                            <article
                              key={pt.id}
                              className={`rounded-lg border p-gutter-md flex flex-col gap-2 ${
                                pt.pinned
                                  ? 'border-brass bg-parchment shadow-xs'
                                  : 'border-parchment-edge bg-parchment/55'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`rounded border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider ${catMeta.badgeClass}`}
                                  >
                                    {catMeta.label}
                                  </span>
                                  {pt.page && (
                                    <button
                                      type="button"
                                      onClick={() => onOpenReader(activeBook.id, pt.page)}
                                      className="font-mono text-mono-sm text-light-primary underline hover:text-light-primary-container cursor-pointer"
                                    >
                                      Page {pt.page}
                                    </button>
                                  )}
                                  {pt.pinned && (
                                    <span className="font-mono text-[11px] uppercase text-light-secondary font-semibold">
                                      Pinned
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onUpdatePoint(activeBook.id, pt.id, { pinned: !pt.pinned })
                                    }
                                    title={pt.pinned ? 'Unpin point' : 'Pin important point'}
                                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-2 py-0.5 font-label text-[12px] text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                                  >
                                    {pt.pinned ? 'Unpin' : 'Pin'}
                                  </button>
                                  {!isEditing && (
                                    <button
                                      type="button"
                                      onClick={() => handleStartEdit(pt)}
                                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-2 py-0.5 font-label text-[12px] text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                                    >
                                      Edit
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => onDeletePoint(activeBook.id, pt.id)}
                                    className="rounded border border-rose-300 bg-rose-50 px-2 py-0.5 font-label text-[12px] text-rose-900 hover:bg-rose-100 cursor-pointer"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>

                              {isEditing ? (
                                <div className="flex flex-col gap-2 pt-1">
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    <select
                                      value={editCategory}
                                      onChange={(e) =>
                                        setEditCategory(e.target.value as SavedNoteCategory)
                                      }
                                      className="rounded border border-parchment-edge bg-light-surface-container-lowest px-2 py-1 font-body text-body-sm text-light-on-surface"
                                    >
                                      {NOTE_CATEGORIES.map((c) => (
                                        <option key={c.value} value={c.value}>
                                          {c.label}
                                        </option>
                                      ))}
                                    </select>
                                    <input
                                      type="number"
                                      min={1}
                                      max={activeBook.pages}
                                      value={editPage}
                                      onChange={(e) => setEditPage(e.target.value)}
                                      placeholder="Page # (optional)"
                                      className="rounded border border-parchment-edge bg-light-surface-container-lowest px-2 py-1 font-mono text-mono-sm text-light-on-surface"
                                    />
                                  </div>
                                  <textarea
                                    rows={2}
                                    value={editText}
                                    onChange={(e) => setEditText(e.target.value)}
                                    className="w-full rounded border border-parchment-edge bg-light-surface-container-lowest px-2.5 py-1.5 font-body text-body-md text-light-on-surface"
                                  />
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => handleSaveEdit(pt.id)}
                                      className="rounded bg-light-primary px-3 py-1 font-label text-label-sm text-light-on-primary cursor-pointer"
                                    >
                                      Save Changes
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingPointId(null)}
                                      className="rounded border border-light-outline-variant px-3 py-1 font-label text-label-sm text-light-on-surface cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <p className="font-body text-body-md text-light-on-surface leading-relaxed whitespace-pre-line">
                                  {pt.text}
                                </p>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Section C: Full Summary & Revision Pad */}
                  <div className="rounded-xl border border-parchment-edge bg-parchment p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <label
                          htmlFor={`notebook-summary-${activeBook.id}`}
                          className="font-headline text-title-lg text-light-on-surface"
                        >
                          Extended Chapter Summary &amp; Revision Scratchpad
                        </label>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          Auto-saved continuously for &ldquo;{activeBook.title}&rdquo;.
                        </p>
                      </div>
                      <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                        {summaryText.length} / 8000 chars
                      </span>
                    </div>

                    <textarea
                      id={`notebook-summary-${activeBook.id}`}
                      rows={6}
                      value={summaryText}
                      onChange={(e) => onUpdateLongNote(activeBook.id, e.target.value)}
                      placeholder={`Write detailed chapter notes, mind maps, or takeaways for "${activeBook.title}"...`}
                      className="w-full rounded-md border border-parchment-edge bg-light-surface-container-lowest p-gutter-md font-body text-body-md text-light-on-surface leading-relaxed placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary"
                    />
                  </div>
                </>
              );
            })()
          )}
        </section>
      </div>
    </div>
  );
};
