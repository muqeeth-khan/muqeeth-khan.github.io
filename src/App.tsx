import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  addNotebookPointOnServer,
  deleteNotebookPointOnServer,
  fetchBookSpreadFromServer,
  fetchSessionFromServer,
  recordProgressOnServer,
  removeBookmarkOnServer,
  toggleBookmarkOnServer,
  toggleShelfOnServer,
  updateNoteOnServer,
  updateNotebookPointOnServer,
  updateSessionPreferencesOnServer,
} from './api/libraryClient';
import { BookInspectorModal } from './components/BookInspectorModal';
import { BookReaderModal } from './components/BookReaderModal';
import { ConceptAnimationStudio } from './components/ConceptAnimationStudio';
import { FolioCard } from './components/FolioCard';
import { HelpDesk } from './components/HelpDesk';
import { QuizAndAiDesk } from './components/QuizAndAiDesk';
import { SavedBooksNotebook } from './components/SavedBooksNotebook';
import { LibraryView, Sidebar } from './components/Sidebar';
import {
  ALL_BOOKS,
  Book,
  HERO_IMAGE_SRC,
  RACKS,
  SECTIONS,
} from './data/libraryCatalog';
import type { QuizDifficulty } from './data/quizBank';
import {
  DEFAULT_QUIZ_STATS,
  type HelpTicket,
  LibraryPersistedState,
  loadPersistedState,
  QuizStats,
  type SavedBookNotePoint,
  type SavedNoteCategory,
  syncLibrarySession,
} from './utils/storage';

type DisplayMode = 'racks' | 'covers';

function parseLocationHash(): { view: LibraryView; genreFilter: string } {
  const hash = window.location.hash.replace(/^#/, '');
  if (hash.startsWith('rack/')) {
    const rackId = hash.slice(5);
    if (RACKS.some((r) => r.id === rackId)) {
      return { view: 'racks', genreFilter: rackId };
    }
  }
  if (
    hash === 'reading-room' ||
    hash === 'quiz' ||
    hash === 'concepts' ||
    hash === 'bookmarks' ||
    hash === 'floor-map' ||
    hash === 'my-shelf' ||
    hash === 'notebook' ||
    hash === 'help-desk'
  ) {
    return { view: hash, genreFilter: 'all' };
  }
  return { view: 'racks', genreFilter: 'all' };
}

export default function App() {
  const initialRoute = useMemo(() => parseLocationHash(), []);
  const [persisted, setPersisted] = useState<LibraryPersistedState>(() => loadPersistedState());
  const [view, setView] = useState<LibraryView>(initialRoute.view);
  const [genreFilter, setGenreFilter] = useState<string>(initialRoute.genreFilter);
  const [displayMode, setDisplayMode] = useState<DisplayMode>('racks');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [highlightedBookId, setHighlightedBookId] = useState<string | null>(null);
  const [inspectorBookId, setInspectorBookId] = useState<string | null>(null);
  const [readerBookId, setReaderBookId] = useState<string | null>(null);
  const [readerPage, setReaderPage] = useState<number>(1);
  const [quizContextBookId, setQuizContextBookId] = useState<string | null>(null);
  const [quizContextDifficulty, setQuizContextDifficulty] = useState<QuizDifficulty>('medium');
  const [quizLaunchSeq, setQuizLaunchSeq] = useState<number>(0);
  const [notebookContextBookId, setNotebookContextBookId] = useState<string | null>(null);
  const [conceptContextBookId, setConceptContextBookId] = useState<string | undefined>(undefined);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const noteSaveTimersRef = useRef<Record<string, number>>({});
  const racksAnchorRef = useRef<HTMLDivElement | null>(null);

  // Hydrate persisted state from Express backend on mount
  useEffect(() => {
    let cancelled = false;
    void fetchSessionFromServer().then((serverState) => {
      if (!cancelled && serverState) {
        setPersisted(serverState);
        void syncLibrarySession(serverState);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep localStorage & IndexedDB synced whenever persisted state updates
  useEffect(() => {
    void syncLibrarySession(persisted);
  }, [persisted]);

  // Listen to browser hash navigation (Back / Forward)
  useEffect(() => {
    const onHashChange = () => {
      const next = parseLocationHash();
      setInspectorBookId(null);
      setReaderBookId(null);
      setView(next.view);
      setGenreFilter(next.genreFilter);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // 3D scroll finishing effect matching Stitch design
  useEffect(() => {
    if (view !== 'racks' || displayMode !== 'racks') return;
    let ticking = false;
    let settleTimer: number | null = null;

    const updateRackTilts = () => {
      ticking = false;
      const vh = window.innerHeight || 900;
      document.querySelectorAll<HTMLElement>('.rack-scroll-3d').forEach((el) => {
        const rect = el.getBoundingClientRect();
        const centerOffset = (rect.top + rect.height / 2 - vh / 2) / vh;
        const tilt = Math.max(-2.2, Math.min(2.2, centerOffset * 2.4));
        el.setAttribute('data-scroll-active', 'true');
        el.style.setProperty('--scroll-tilt', `${tilt.toFixed(2)}deg`);
      });
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        document
          .querySelectorAll<HTMLElement>('.rack-scroll-3d')
          .forEach((el) => el.removeAttribute('data-scroll-active'));
      }, 240);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateRackTilts);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
    };
  }, [view, displayMode]);

  const filteredRacks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RACKS.filter((r) => genreFilter === 'all' || r.id === genreFilter)
      .map((r) => {
        const books = ALL_BOOKS.filter(
          (b) =>
            b.rackId === r.id &&
            (!q ||
              b.title.toLowerCase().includes(q) ||
              b.author.toLowerCase().includes(q) ||
              b.rackName.toLowerCase().includes(q) ||
              `rack ${b.rackCode}`.toLowerCase().includes(q))
        );
        return { ...r, filteredBooks: books };
      })
      .filter((r) => r.filteredBooks.length > 0);
  }, [genreFilter, searchQuery]);

  const totalShownVolumes = useMemo(
    () => filteredRacks.reduce((acc, r) => acc + r.filteredBooks.length, 0),
    [filteredRacks]
  );

  const activeReadingBook = useMemo<Book>(
    () => ALL_BOOKS.find((b) => b.id === persisted.lastReadBookId) || ALL_BOOKS[0],
    [persisted.lastReadBookId]
  );

  const inspectorBook = useMemo(
    () => (inspectorBookId ? ALL_BOOKS.find((b) => b.id === inspectorBookId) || null : null),
    [inspectorBookId]
  );

  const readerBook = useMemo(
    () => (readerBookId ? ALL_BOOKS.find((b) => b.id === readerBookId) || null : null),
    [readerBookId]
  );

  const scrollToElementId = useCallback((elementId: string, block: ScrollLogicalPosition = 'start') => {
    window.setTimeout(() => {
      const el = document.getElementById(elementId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block });
      }
    }, 60);
  }, []);

  const handleSelectAllRacks = useCallback(() => {
    setInspectorBookId(null);
    setReaderBookId(null);
    setView('racks');
    setGenreFilter('all');
    setSearchQuery('');
    setHighlightedBookId(null);
    if (window.location.hash !== '#racks') {
      window.history.pushState(null, '', '#racks');
    }
    scrollToElementId('racks-section-anchor', 'start');
  }, [scrollToElementId]);

  const handleSelectView = useCallback(
    (nextView: LibraryView) => {
      if (nextView === 'racks') {
        handleSelectAllRacks();
        return;
      }
      setInspectorBookId(null);
      setReaderBookId(null);
      setView(nextView);
      setHighlightedBookId(null);
      const nextHash = `#${nextView}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
      scrollToElementId('racks-section-anchor', 'start');
    },
    [handleSelectAllRacks, scrollToElementId]
  );

  const handleOpenQuizForBook = useCallback(
    (bookId: string, difficulty?: QuizDifficulty) => {
      setQuizContextBookId(bookId);
      if (difficulty) {
        setQuizContextDifficulty(difficulty);
        setQuizLaunchSeq((n) => n + 1);
      }
      handleSelectView('quiz');
    },
    [handleSelectView]
  );

  const handleOpenConceptsForBook = useCallback(
    (bookId: string) => {
      setConceptContextBookId(bookId);
      handleSelectView('concepts');
    },
    [handleSelectView]
  );

  const handleUpdateQuizStats = useCallback((nextStats: QuizStats) => {
    setPersisted((prev) => ({
      ...prev,
      quizStats: nextStats,
    }));
  }, []);

  const handleUpdateHelpTickets = useCallback((nextTickets: HelpTicket[]) => {
    setPersisted((prev) => ({
      ...prev,
      helpTickets: nextTickets,
    }));
  }, []);

  const handleSelectGenre = useCallback(
    (genreId: string) => {
      setInspectorBookId(null);
      setReaderBookId(null);
      setView('racks');
      setDisplayMode('racks');
      setGenreFilter(genreId);
      setSearchQuery('');
      setHighlightedBookId(null);
      const nextHash = `#rack/${genreId}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
      scrollToElementId(`rack-${genreId}`, 'start');
    },
    [scrollToElementId]
  );

  const handleLocateBook = useCallback(
    (bookId: string) => {
      const book = ALL_BOOKS.find((b) => b.id === bookId);
      if (!book) return;
      setInspectorBookId(null);
      setReaderBookId(null);
      setView('racks');
      setDisplayMode('racks');
      setGenreFilter('all');
      setSearchQuery('');
      setHighlightedBookId(bookId);
      if (window.location.hash !== '#racks') {
        window.history.pushState(null, '', '#racks');
      }
      scrollToElementId(`spine-${bookId}`, 'center');
    },
    [scrollToElementId]
  );

  const handleOpenReader = useCallback((bookId: string, startPage = 1) => {
    const book = ALL_BOOKS.find((b) => b.id === bookId);
    if (!book) return;
    setInspectorBookId(null);
    const clamped = Math.max(
      1,
      Math.min(book.pages, startPage % 2 === 0 ? startPage - 1 : startPage)
    );
    setReaderBookId(bookId);
    setReaderPage(clamped);
    setPersisted((prev) => ({
      ...prev,
      lastReadBookId: bookId,
      progress: { ...prev.progress, [bookId]: clamped },
    }));
    void recordProgressOnServer(bookId, clamped);
    void fetchBookSpreadFromServer(bookId, clamped);
  }, []);

  const handleChangeReaderPage = useCallback(
    (newPage: number) => {
      if (!readerBookId) return;
      setReaderPage(newPage);
      setPersisted((prev) => ({
        ...prev,
        progress: { ...prev.progress, [readerBookId]: newPage },
      }));
      void recordProgressOnServer(readerBookId, newPage);
    },
    [readerBookId]
  );

  const handleToggleShelf = useCallback((bookId: string) => {
    setPersisted((prev) => {
      const exists = prev.myShelf.includes(bookId);
      return {
        ...prev,
        myShelf: exists ? prev.myShelf.filter((id) => id !== bookId) : [...prev.myShelf, bookId],
      };
    });
    void toggleShelfOnServer(bookId).then((res) => {
      if (res) {
        setPersisted((prev) => ({ ...prev, myShelf: res.myShelf }));
      }
    });
  }, []);

  const handleToggleBookmark = useCallback((bookId: string, page: number) => {
    setPersisted((prev) => {
      const nextBookmarks = { ...prev.bookmarks };
      if (nextBookmarks[bookId] === page) {
        delete nextBookmarks[bookId];
      } else {
        nextBookmarks[bookId] = page;
      }
      return { ...prev, bookmarks: nextBookmarks };
    });
    void toggleBookmarkOnServer(bookId, page).then((res) => {
      if (res) {
        setPersisted((prev) => ({ ...prev, bookmarks: res.bookmarks }));
      }
    });
  }, []);

  const handleRemoveBookmark = useCallback((bookId: string) => {
    setPersisted((prev) => {
      const nextBookmarks = { ...prev.bookmarks };
      delete nextBookmarks[bookId];
      return { ...prev, bookmarks: nextBookmarks };
    });
    void removeBookmarkOnServer(bookId).then((res) => {
      if (res) {
        setPersisted((prev) => ({ ...prev, bookmarks: res.bookmarks }));
      }
    });
  }, []);

  const handleUpdateNote = useCallback((bookId: string, note: string) => {
    setPersisted((prev) => ({
      ...prev,
      notes: { ...prev.notes, [bookId]: note },
    }));
    const existingTimer = noteSaveTimersRef.current[bookId];
    if (existingTimer) {
      window.clearTimeout(existingTimer);
    }
    noteSaveTimersRef.current[bookId] = window.setTimeout(() => {
      void updateNoteOnServer(bookId, note);
    }, 300);
  }, []);

  const handleOpenNotebookForBook = useCallback(
    (bookId: string) => {
      setPersisted((prev) => {
        if (prev.myShelf.includes(bookId)) return prev;
        void toggleShelfOnServer(bookId).then((res) => {
          if (res) {
            setPersisted((curr) => ({ ...curr, myShelf: res.myShelf }));
          }
        });
        return {
          ...prev,
          myShelf: [...prev.myShelf, bookId],
        };
      });
      setNotebookContextBookId(bookId);
      handleSelectView('notebook');
    },
    [handleSelectView]
  );

  const handleAddNotebookPoint = useCallback(
    (
      bookId: string,
      payload: {
        text: string;
        page?: number;
        category: SavedNoteCategory;
        pinned?: boolean;
        autoSaveBook?: boolean;
      }
    ) => {
      const tempPoint: SavedBookNotePoint = {
        id: `pt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        text: payload.text.trim(),
        page: payload.page,
        category: payload.category,
        pinned: Boolean(payload.pinned),
        createdAt: new Date().toISOString(),
      };
      setPersisted((prev) => {
        const existing = prev.savedNotebooks[bookId] || [];
        const nextShelf =
          payload.autoSaveBook !== false && !prev.myShelf.includes(bookId)
            ? [...prev.myShelf, bookId]
            : prev.myShelf;
        return {
          ...prev,
          myShelf: nextShelf,
          savedNotebooks: {
            ...prev.savedNotebooks,
            [bookId]: [tempPoint, ...existing],
          },
        };
      });
      void addNotebookPointOnServer(bookId, payload).then((res) => {
        if (res.ok) {
          setPersisted((prev) => ({
            ...prev,
            myShelf: res.data.myShelf,
            savedNotebooks: res.data.savedNotebooks,
          }));
        }
      });
    },
    []
  );

  const handleUpdateNotebookPoint = useCallback(
    (
      bookId: string,
      pointId: string,
      patch: Partial<Pick<SavedBookNotePoint, 'text' | 'page' | 'category' | 'pinned'>>
    ) => {
      setPersisted((prev) => {
        const existing = prev.savedNotebooks[bookId] || [];
        return {
          ...prev,
          savedNotebooks: {
            ...prev.savedNotebooks,
            [bookId]: existing.map((pt) => (pt.id === pointId ? { ...pt, ...patch } : pt)),
          },
        };
      });
      void updateNotebookPointOnServer(bookId, pointId, patch).then((res) => {
        if (res.ok) {
          setPersisted((prev) => ({
            ...prev,
            savedNotebooks: res.data.savedNotebooks,
          }));
        }
      });
    },
    []
  );

  const handleDeleteNotebookPoint = useCallback((bookId: string, pointId: string) => {
    setPersisted((prev) => {
      const existing = prev.savedNotebooks[bookId] || [];
      return {
        ...prev,
        savedNotebooks: {
          ...prev.savedNotebooks,
          [bookId]: existing.filter((pt) => pt.id !== pointId),
        },
      };
    });
    void deleteNotebookPointOnServer(bookId, pointId).then((res) => {
      if (res.ok) {
        setPersisted((prev) => ({
          ...prev,
          savedNotebooks: res.data.savedNotebooks,
        }));
      }
    });
  }, []);

  const handleAdjustFont = useCallback((delta: number) => {
    setPersisted((prev) => {
      const readerFontPx = Math.max(12, Math.min(24, (prev.readerFontPx || 16) + delta));
      void updateSessionPreferencesOnServer({ readerFontPx });
      return { ...prev, readerFontPx };
    });
  }, []);

  const handleAdjustZoom = useCallback((delta: number) => {
    setPersisted((prev) => {
      const readerZoom = Math.max(70, Math.min(160, (prev.readerZoom || 100) + delta));
      void updateSessionPreferencesOnServer({ readerZoom });
      return { ...prev, readerZoom };
    });
  }, []);

  const handleResetZoom = useCallback(() => {
    setPersisted((prev) => {
      void updateSessionPreferencesOnServer({ readerZoom: 100 });
      return { ...prev, readerZoom: 100 };
    });
  }, []);

  const getSavedPage = (bookId: string) =>
    persisted.progress[bookId] || persisted.bookmarks[bookId] || 1;

  const openHelpTicketsCount = useMemo(
    () => (persisted.helpTickets || []).filter((t) => t.status === 'open').length,
    [persisted.helpTickets]
  );

  const notebookPointsCount = useMemo(
    () =>
      Object.values(persisted.savedNotebooks || {}).reduce(
        (sum, pts) => sum + (Array.isArray(pts) ? pts.length : 0),
        0
      ),
    [persisted.savedNotebooks]
  );

  // Dynamic status label
  const statusText = useMemo(() => {
    if (view === 'reading-room') {
      return `Reading Room · Currently reading ${activeReadingBook.title}`;
    }
    if (view === 'quiz') {
      const stats = persisted.quizStats || DEFAULT_QUIZ_STATS;
      return `Quiz & AI Desk · ${stats.completed} ${stats.completed === 1 ? 'quiz' : 'quizzes'} completed`;
    }
    if (view === 'concepts') {
      return 'Verified Tough Concept Videos & Live AI Concept Verifier';
    }
    if (view === 'bookmarks') {
      const count = Object.keys(persisted.bookmarks).length;
      return `${count} bookmarked ${count === 1 ? 'volume' : 'volumes'}`;
    }
    if (view === 'floor-map') {
      const wingCount = new Set(RACKS.map((r) => r.wing)).size;
      return `Conservatory Floor Map · ${RACKS.length} Racks (A–T) across ${wingCount} Wings`;
    }
    if (view === 'my-shelf') {
      const count = persisted.myShelf.length;
      return `${count} ${count === 1 ? 'volume' : 'volumes'} on My Shelf`;
    }
    if (view === 'notebook') {
      const savedCount = persisted.myShelf.length;
      return `Saved Books Notebook · ${savedCount} saved ${savedCount === 1 ? 'book' : 'books'} · ${notebookPointsCount} important points`;
    }
    if (view === 'help-desk') {
      const totalTickets = (persisted.helpTickets || []).length;
      return `Library Help Desk · ${openHelpTicketsCount} open · ${totalTickets} total requests`;
    }
    return `${totalShownVolumes} volumes across ${filteredRacks.length} walnut racks`;
  }, [
    view,
    activeReadingBook.title,
    persisted.bookmarks,
    persisted.myShelf.length,
    persisted.quizStats,
    persisted.helpTickets,
    notebookPointsCount,
    openHelpTicketsCount,
    totalShownVolumes,
    filteredRacks.length,
  ]);

  const showResetFilter = view === 'racks' && (genreFilter !== 'all' || searchQuery.trim() !== '');

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-light-surface text-light-on-surface">
      <Sidebar
        activeView={view}
        genreFilter={genreFilter}
        bookmarkCount={Object.keys(persisted.bookmarks).length}
        myShelfCount={persisted.myShelf.length}
        notebookPointsCount={notebookPointsCount}
        quizCompletedCount={(persisted.quizStats || DEFAULT_QUIZ_STATS).completed}
        openHelpTicketsCount={openHelpTicketsCount}
        onSelectView={handleSelectView}
        onSelectAllRacks={handleSelectAllRacks}
        onSelectGenre={handleSelectGenre}
      />

      {/* Main Reading Hall */}
      <main
        id="top"
        className="animate-hall-open flex-1 min-w-0 p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-7xl mx-auto w-full"
      >
        {/* Architectural Header Banner */}
        <section className="relative overflow-hidden rounded-xl border border-light-outline-variant bg-walnut-deep text-parchment shadow-md min-h-[208px] flex items-center">
          {!heroImgFailed && (
            <img
              src={HERO_IMAGE_SRC}
              alt="Sunlit conservatory library bookshelves"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="absolute inset-0 h-full w-full object-cover opacity-45"
            />
          )}
          <div className="relative z-10 w-full bg-gradient-to-r from-walnut-deep/95 via-walnut-deep/85 to-walnut-deep/45 p-gutter-lg lg:p-gutter-xl flex flex-col justify-center gap-gutter-sm">
            <div className="flex flex-wrap lg:flex-nowrap items-end justify-between gap-gutter-md">
              <div className="flex-1 min-w-0">
                <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-parchment leading-tight text-balance">
                  The Conservatory Racks
                </h1>
                <p className="font-body text-body-lg text-parchment-edge max-w-2xl mt-1">
                  Pull any volume from the walnut shelves to inspect its exact rack coordinates or
                  open the animated page-by-page reader.
                </p>
              </div>

              {/* Searchbar Component */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setView('racks');
                }}
                role="search"
                className="flex w-full sm:w-80 shrink-0 items-center gap-gutter-sm rounded-full border border-parchment-edge/40 bg-light-surface-container-lowest text-light-on-surface px-gutter-md py-gutter-xs shadow-sm"
              >
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setView('racks');
                    setSearchQuery(e.target.value);
                  }}
                  aria-label="Search library catalog"
                  placeholder="Search title, author, or Rack..."
                  className="w-full border-none bg-transparent font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
                />
                <button
                  type="submit"
                  aria-label="Submit search"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-light-primary text-light-on-primary cursor-pointer hover:bg-light-primary-container transition-colors"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    search
                  </span>
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* Toolbar: View Mode & Status */}
        <div id="racks-section-anchor" ref={racksAnchorRef} className="scroll-mt-4">
          <section className="flex flex-wrap items-center justify-between gap-gutter-md rounded-lg border border-light-outline-variant bg-light-surface-container-low px-gutter-lg py-gutter-md">
            <div className="flex flex-wrap items-center gap-gutter-md">
              <span className="font-title text-title-md text-light-on-surface tabular-nums">
                {statusText}
              </span>
              {showResetFilter && (
                <button
                  type="button"
                  onClick={handleSelectAllRacks}
                  className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-sm text-light-primary hover:bg-light-surface-container cursor-pointer whitespace-nowrap"
                >
                  Show all racks
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => handleSelectView('help-desk')}
                className={`inline-flex items-center gap-gutter-xs rounded-md border px-gutter-md py-gutter-xs font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  view === 'help-desk'
                    ? 'border-light-primary bg-light-primary text-light-on-primary'
                    : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  support_agent
                </span>
                <span>Help Desk</span>
              </button>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Display:
              </span>
              <div className="inline-flex rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xs gap-gutter-xs">
                <button
                  type="button"
                  onClick={() => {
                    setView('racks');
                    setDisplayMode('racks');
                  }}
                  className={`rounded px-gutter-md py-gutter-xs font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
                    displayMode === 'racks'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  Wood Shelves
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setView('racks');
                    setDisplayMode('covers');
                  }}
                  className={`rounded px-gutter-md py-gutter-xs font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
                    displayMode === 'covers'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  Folio Cards
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Dynamic Main Content Container */}
        <div className="flex flex-col gap-gutter-xl">
          {/* Library Help Desk View */}
          {view === 'help-desk' && (
            <HelpDesk
              activeReadingBook={activeReadingBook}
              tickets={persisted.helpTickets || []}
              onUpdateTickets={handleUpdateHelpTickets}
              onOpenReader={handleOpenReader}
              onLocateBook={handleLocateBook}
              onSelectView={handleSelectView}
              onSelectRack={handleSelectGenre}
            />
          )}

          {/* Quiz & AI Study Desk View */}
          {view === 'quiz' && (
            <QuizAndAiDesk
              activeReadingBook={activeReadingBook}
              initialBookId={quizContextBookId}
              initialDifficulty={quizContextDifficulty}
              launchSequence={quizLaunchSeq}
              quizStats={persisted.quizStats || DEFAULT_QUIZ_STATS}
              onUpdateQuizStats={handleUpdateQuizStats}
              onOpenReader={handleOpenReader}
            />
          )}

          {/* Verified Tough Concept Videos & AI Verifier View */}
          {view === 'concepts' && (
            <ConceptAnimationStudio
              initialBookId={conceptContextBookId}
              onOpenReaderById={(bookId) => handleOpenReader(bookId)}
              onLaunchTopicQuiz={({ bookId }) => {
                if (bookId) {
                  handleOpenQuizForBook(bookId, 'medium');
                } else {
                  handleSelectView('quiz');
                }
              }}
            />
          )}

          {/* Reading Room View */}
          {view === 'reading-room' && (() => {
            const resumePg = getSavedPage(activeReadingBook.id);
            const recentBooks = ALL_BOOKS.filter(
              (b) => b.id !== activeReadingBook.id && typeof persisted.progress[b.id] === 'number'
            ).map((book) => ({
              book,
              page: persisted.progress[book.id],
            }));

            return (
              <div className="flex flex-col gap-gutter-lg">
                <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-gutter-lg">
                  <div className="flex flex-col gap-gutter-sm max-w-xl">
                    <span className="font-mono text-mono-sm text-light-secondary uppercase">
                      Active Reading Desk
                    </span>
                    <h2 className="font-headline text-headline-lg text-light-on-surface">
                      {activeReadingBook.title}
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      By {activeReadingBook.author} · {activeReadingBook.rackName} · Saved at Page{' '}
                      {resumePg} of {activeReadingBook.pages}
                    </p>
                    <div className="flex flex-wrap gap-gutter-sm mt-gutter-sm">
                      <button
                        type="button"
                        onClick={() => handleOpenReader(activeReadingBook.id, resumePg)}
                        className="inline-flex items-center gap-gutter-sm rounded-md bg-light-primary px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-primary hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          menu_book
                        </span>
                        <span>
                          {resumePg > 1 ? `Resume Page ${resumePg}` : 'Continue Reading'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLocateBook(activeReadingBook.id)}
                        className="inline-flex items-center gap-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          my_location
                        </span>
                        <span>Locate on Rack {activeReadingBook.rackCode}</span>
                      </button>
                    </div>
                  </div>

                  <div className="rounded-lg bg-walnut-deep p-gutter-lg text-parchment shadow-lg flex items-center gap-gutter-md shrink-0">
                    <div
                      style={{
                        backgroundColor: activeReadingBook.color,
                        color: activeReadingBook.spineText,
                        height: '160px',
                        width: '44px',
                      }}
                      className="book-spine rounded-t-sm flex items-center justify-center px-1"
                    >
                      <span className="text-[11px] font-bold [writing-mode:vertical-rl] rotate-180 truncate">
                        {activeReadingBook.title}
                      </span>
                    </div>
                    <div>
                      <p className="font-mono text-mono-sm text-brass-light">
                        RACK {activeReadingBook.rackCode}
                      </p>
                      <p className="font-body text-body-md">
                        Shelf {activeReadingBook.shelf} · Spot {activeReadingBook.spot}
                      </p>
                      <p className="font-label text-label-sm text-parchment-edge mt-1">
                        {activeReadingBook.wing}
                      </p>
                    </div>
                  </div>
                </section>

                {recentBooks.length > 0 && (
                  <div className="flex flex-col gap-gutter-md">
                    <h3 className="font-headline text-headline-md text-light-on-surface">
                      Recently Opened Volumes
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
                      {recentBooks.map(({ book, page }) => (
                        <FolioCard
                          key={book.id}
                          book={book}
                          savedPage={page}
                          onOpenReader={handleOpenReader}
                          onLocateBook={handleLocateBook}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Bookmarks & Notes View */}
          {view === 'bookmarks' && (() => {
            const bookmarkedBooks = ALL_BOOKS.filter(
              (b) => typeof persisted.bookmarks[b.id] === 'number'
            );
            if (bookmarkedBooks.length === 0) {
              return (
                <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center">
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    No bookmarks yet. Open any book and tap Bookmark to save your page.
                  </p>
                </div>
              );
            }
            return (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
                {bookmarkedBooks.map((b) => {
                  const pg = persisted.bookmarks[b.id];
                  return (
                    <FolioCard
                      key={b.id}
                      book={b}
                      savedPage={pg}
                      customSub={`Bookmarked at Page ${pg} of ${b.pages}`}
                      note={persisted.notes[b.id] || ''}
                      onUpdateNote={(note) => handleUpdateNote(b.id, note)}
                      onOpenReader={handleOpenReader}
                      onLocateBook={handleLocateBook}
                      onRemoveBookmark={() => handleRemoveBookmark(b.id)}
                    />
                  );
                })}
              </div>
            );
          })()}

          {/* Conservatory Floor Map View (Ordered A–T by Section) */}
          {view === 'floor-map' && (
            <div className="flex flex-col gap-gutter-xl">
              {SECTIONS.map((sec) => {
                const secRacks = sec.rackIds
                  .map((id) => RACKS.find((r) => r.id === id))
                  .filter((r): r is NonNullable<typeof r> => Boolean(r));
                return (
                  <section key={sec.id} className="flex flex-col gap-gutter-md">
                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-xs">
                      <div>
                        <h2 className="font-display text-headline-md text-light-on-surface leading-tight">
                          {sec.name}
                        </h2>
                        <p className="font-body text-body-md text-light-on-surface-variant">
                          {sec.desc}
                        </p>
                      </div>
                      <span className="font-mono text-mono-sm text-light-secondary uppercase tracking-wider">
                        {secRacks.map((r) => `Rack ${r.code}`).join(' · ')}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                      {secRacks.map((r) => (
                        <div
                          key={r.id}
                          className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm flex items-center justify-between gap-gutter-md"
                        >
                          <div className="flex items-center gap-gutter-md min-w-0">
                            <span className="brass-plaque flex h-12 w-12 shrink-0 items-center justify-center rounded-md font-display text-headline-md text-walnut-deep font-bold">
                              {r.code}
                            </span>
                            <div className="min-w-0">
                              <h3 className="font-headline text-title-md text-light-on-surface truncate">
                                {r.name}
                              </h3>
                              <p className="font-body text-body-md text-light-on-surface-variant truncate">
                                {r.wing} · {r.books.length} volumes
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSelectGenre(r.id)}
                            className="rounded-md bg-light-primary px-gutter-md py-gutter-xs font-label text-label-sm text-light-on-primary hover:bg-light-primary-container transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                          >
                            Walk to Rack
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}

          {/* Saved Books Separate Notebook View */}
          {view === 'notebook' && (
            <SavedBooksNotebook
              myShelfIds={persisted.myShelf}
              notesMap={persisted.notes}
              savedNotebooks={persisted.savedNotebooks || {}}
              progressMap={persisted.progress}
              initialBookId={notebookContextBookId}
              onAddPoint={handleAddNotebookPoint}
              onUpdatePoint={handleUpdateNotebookPoint}
              onDeletePoint={handleDeleteNotebookPoint}
              onUpdateLongNote={handleUpdateNote}
              onToggleShelf={handleToggleShelf}
              onOpenReader={handleOpenReader}
              onOpenQuizForBook={handleOpenQuizForBook}
            />
          )}

          {/* My Shelf View */}
          {view === 'my-shelf' && (() => {
            const savedBooks = ALL_BOOKS.filter((b) => persisted.myShelf.includes(b.id));
            if (savedBooks.length === 0) {
              return (
                <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Your personal shelf is empty. Pull any volume from the walnut racks and tap Save
                    to keep it here.
                  </p>
                  <button
                    type="button"
                    onClick={handleSelectAllRacks}
                    className="rounded-md bg-light-primary px-gutter-lg py-gutter-sm font-label text-label-sm text-light-on-primary hover:bg-light-primary-container cursor-pointer"
                  >
                    Browse All Racks
                  </button>
                </div>
              );
            }
            return (
              <div className="flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm rounded-xl border border-parchment-edge bg-parchment px-gutter-lg py-gutter-md">
                  <div>
                    <h2 className="font-headline text-title-md text-light-on-surface">
                      Personal Saved Shelf ({savedBooks.length})
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Open any volume&apos;s dedicated notebook page to jot down important points,
                      formulas, quotes, and study notes.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectView('notebook')}
                    className="inline-flex items-center gap-gutter-xs rounded-md bg-walnut-deep px-gutter-md py-gutter-sm font-label text-label-sm text-brass-light hover:bg-walnut-mid transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      edit_note
                    </span>
                    <span>Open Saved Books Notebook</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
                  {savedBooks.map((b) => (
                    <FolioCard
                      key={b.id}
                      book={b}
                      savedPage={getSavedPage(b.id)}
                      notebookPointsCount={(persisted.savedNotebooks?.[b.id] || []).length}
                      onOpenReader={handleOpenReader}
                      onLocateBook={handleLocateBook}
                      onOpenNotebook={handleOpenNotebookForBook}
                    />
                  ))}
                </div>
              </div>
            );
          })()}

          {/* All Racks View (Folio Cards Mode) */}
          {view === 'racks' && displayMode === 'covers' && (
            <>
              {filteredRacks.length === 0 ? (
                <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center">
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    No volumes matched &ldquo;{searchQuery}&rdquo;. Try another title, author, or
                    rack code.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
                  {filteredRacks
                    .flatMap((r) => r.filteredBooks)
                    .map((b) => (
                      <FolioCard
                        key={b.id}
                        book={b}
                        savedPage={getSavedPage(b.id)}
                        onOpenReader={handleOpenReader}
                        onLocateBook={handleLocateBook}
                      />
                    ))}
                </div>
              )}
            </>
          )}

          {/* All Racks View (Wood Shelves Mode) */}
          {view === 'racks' && displayMode === 'racks' && (
            <>
              {filteredRacks.length === 0 ? (
                <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center">
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    No volumes matched &ldquo;{searchQuery}&rdquo;. Try another title, author, or
                    rack code.
                  </p>
                </div>
              ) : (
                SECTIONS.map((sec) => {
                  const secRacks = sec.rackIds
                    .map((id) => filteredRacks.find((r) => r.id === id))
                    .filter((r): r is NonNullable<typeof r> => Boolean(r));
                  if (secRacks.length === 0) return null;
                  const secVolumes = secRacks.reduce((sum, r) => sum + r.filteredBooks.length, 0);

                  return (
                    <div key={sec.id} className="flex flex-col gap-gutter-lg">
                      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b-2 border-brass/45 pb-gutter-sm pt-gutter-sm">
                        <div className="flex items-center gap-gutter-sm">
                          <span className="h-5 w-1.5 rounded-full bg-light-primary" />
                          <div>
                            <h2 className="font-display text-headline-md text-light-on-surface leading-tight">
                              {sec.name}
                            </h2>
                            <p className="font-body text-body-md text-light-on-surface-variant">
                              {sec.desc}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant uppercase tracking-wider tabular-nums">
                          {secRacks.map((r) => `Rack ${r.code}`).join(' · ')} · {secVolumes} volumes
                        </span>
                      </div>

                      {secRacks.map((r) => {
                        const shelf1 = r.filteredBooks.filter((b) => b.shelf === 1);
                        const shelf2 = r.filteredBooks.filter((b) => b.shelf === 2);

                        return (
                          <section
                            key={r.id}
                            id={`rack-${r.id}`}
                            aria-label={`Rack ${r.code}: ${r.name}`}
                            className="wood-case rack-scroll-3d rounded-xl p-gutter-lg lg:p-gutter-xl text-parchment scroll-mt-4"
                          >
                            <header className="flex flex-wrap items-center justify-between gap-gutter-md mb-gutter-lg">
                              <div className="flex items-center gap-gutter-md">
                                <span className="brass-plaque flex h-12 w-12 shrink-0 items-center justify-center rounded-md font-display text-headline-md text-walnut-deep font-bold">
                                  {r.code}
                                </span>
                                <div>
                                  <span className="block font-mono text-[11px] uppercase tracking-wider text-brass-light">
                                    {sec.name}
                                  </span>
                                  <h3 className="font-headline text-headline-md text-parchment">
                                    {r.name}
                                  </h3>
                                  <p className="font-body text-body-md text-parchment-edge">
                                    {r.tagline} · {r.wing} · {r.filteredBooks.length} volumes
                                  </p>
                                </div>
                              </div>
                              <span className="rounded-full border border-brass/50 bg-walnut-deep/70 px-gutter-md py-gutter-xs font-mono text-mono-sm text-brass-light">
                                RACK {r.code}
                              </span>
                            </header>

                            <div className="flex flex-col gap-gutter-lg">
                              {([1, 2] as const).map((shelfNum) => {
                                const booksOnShelf = shelfNum === 1 ? shelf1 : shelf2;
                                return (
                                  <div key={shelfNum} className="flex flex-col">
                                    <div className="shelf-cavity rounded-t-md px-gutter-sm pt-gutter-lg flex items-end gap-1 min-h-[258px] overflow-x-auto">
                                      {booksOnShelf.map((b) => (
                                        <button
                                          key={b.id}
                                          type="button"
                                          id={`spine-${b.id}`}
                                          onClick={() => setInspectorBookId(b.id)}
                                          title={`${b.title} by ${b.author} (${b.pages}p)`}
                                          aria-label={`${b.title} by ${b.author}`}
                                          style={{
                                            height: `${b.heightPx}px`,
                                            backgroundColor: b.color,
                                            color: b.spineText,
                                          }}
                                          className={`book-spine flex-1 min-w-[34px] rounded-t-sm px-1 py-3 flex items-center justify-center cursor-pointer focus-visible:outline-none ${
                                            highlightedBookId === b.id ? 'spotlight-pulse' : ''
                                          }`}
                                        >
                                          <span className="max-h-full rotate-180 truncate font-label text-[13px] font-bold leading-tight [writing-mode:vertical-rl]">
                                            {b.title}
                                          </span>
                                        </button>
                                      ))}
                                    </div>
                                    <div className="shelf-ledge h-4 rounded-b-sm" />
                                    <div className="mt-gutter-xs flex items-center justify-between px-gutter-xs">
                                      <span className="font-mono text-mono-sm text-brass-light uppercase">
                                        Shelf {shelfNum}
                                      </span>
                                      <span className="font-label text-label-sm text-parchment-edge tabular-nums">
                                        {booksOnShelf.length} books
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </section>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </>
          )}
        </div>
      </main>

      {/* Book Action Inspector Modal */}
      <BookInspectorModal
        book={inspectorBook}
        savedPage={inspectorBook ? getSavedPage(inspectorBook.id) : 1}
        bookmarkedPage={inspectorBook ? persisted.bookmarks[inspectorBook.id] : undefined}
        isOnShelf={inspectorBook ? persisted.myShelf.includes(inspectorBook.id) : false}
        onClose={() => setInspectorBookId(null)}
        onReadBook={handleOpenReader}
        onLocateBook={handleLocateBook}
        onToggleShelf={handleToggleShelf}
        onOpenQuizForBook={handleOpenQuizForBook}
        onOpenNotebookForBook={handleOpenNotebookForBook}
        onOpenConceptsForBook={handleOpenConceptsForBook}
      />

      {/* Animated Page-by-Page Book Reader Modal */}
      <BookReaderModal
        book={readerBook}
        currentPage={readerPage}
        bookmarkedPage={readerBook ? persisted.bookmarks[readerBook.id] : undefined}
        fontPx={persisted.readerFontPx}
        zoomPct={persisted.readerZoom}
        savedPoints={readerBook ? persisted.savedNotebooks?.[readerBook.id] || [] : []}
        onClose={() => setReaderBookId(null)}
        onGoToAllRacks={handleSelectAllRacks}
        onChangePage={handleChangeReaderPage}
        onAdjustFont={handleAdjustFont}
        onAdjustZoom={handleAdjustZoom}
        onResetZoom={handleResetZoom}
        onToggleBookmark={handleToggleBookmark}
        onOpenQuizForBook={handleOpenQuizForBook}
        onAddNotebookPoint={handleAddNotebookPoint}
        onOpenNotebookForBook={handleOpenNotebookForBook}
        onOpenConceptsForBook={handleOpenConceptsForBook}
      />
    </div>
  );
}
