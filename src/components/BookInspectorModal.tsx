import React, { useEffect, useState } from 'react';
import { ExternalBookInfo, fetchExternalBookInfo } from '../api/libraryClient';
import { getBookPublicationBrief } from '../data/bookPublicationData';
import { Book } from '../data/libraryCatalog';
import type { QuizDifficulty } from '../data/quizBank';

interface BookInspectorModalProps {
  book: Book | null;
  savedPage: number;
  bookmarkedPage?: number;
  isOnShelf: boolean;
  onClose: () => void;
  onReadBook: (bookId: string, page: number) => void;
  onLocateBook: (bookId: string) => void;
  onToggleShelf: (bookId: string) => void;
  onOpenQuizForBook?: (bookId: string, difficulty?: QuizDifficulty) => void;
  onOpenNotebookForBook?: (bookId: string) => void;
  onOpenConceptsForBook?: (bookId: string) => void;
}

export const BookInspectorModal: React.FC<BookInspectorModalProps> = ({
  book,
  savedPage,
  bookmarkedPage,
  isOnShelf,
  onClose,
  onReadBook,
  onLocateBook,
  onToggleShelf,
  onOpenQuizForBook,
  onOpenNotebookForBook,
  onOpenConceptsForBook,
}) => {
  const [externalInfo, setExternalInfo] = useState<ExternalBookInfo | null>(null);
  const [loadingExternal, setLoadingExternal] = useState(false);

  useEffect(() => {
    if (!book) {
      setExternalInfo(null);
      return;
    }
    let cancelled = false;
    setLoadingExternal(true);
    setExternalInfo(null);
    void fetchExternalBookInfo(book.id).then((info) => {
      if (!cancelled) {
        setExternalInfo(info);
        setLoadingExternal(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [book]);

  useEffect(() => {
    if (!book) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [book, onClose]);

  if (!book) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspector-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-on-surface/55 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-2xl text-light-on-surface flex flex-col gap-gutter-md max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-gutter-md">
          <div className="flex items-start gap-gutter-md min-w-0">
            <div
              style={{ backgroundColor: book.color }}
              className="h-20 w-8 shrink-0 rounded-sm border border-walnut-deep shadow-md"
            />
            <div className="min-w-0">
              <p className="font-label text-label-sm text-light-secondary mb-gutter-xs">
                {book.rackName} · {book.wing}
              </p>
              <h2 id="inspector-title" className="font-headline text-headline-md text-light-on-surface">
                {book.title}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {book.author} · {book.pages} pages
                {savedPage > 1 ? ` · Saved at p. ${savedPage}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-light-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {/* Exact Rack Coordinate Card */}
        <div className="rounded-lg border border-light-outline-variant bg-parchment p-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-light-secondary" aria-hidden="true">
              location_on
            </span>
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Library Call Location
              </p>
              <p className="font-mono text-mono-sm text-light-on-surface">
                Rack {book.rackCode} · Shelf {book.shelf} · Spot {book.spot}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleShelf(book.id)}
              className={`inline-flex items-center gap-gutter-xs rounded-md border px-gutter-md py-gutter-xs font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
                isOnShelf
                  ? 'border-light-primary bg-light-surface-variant text-light-primary'
                  : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {isOnShelf ? 'bookmark_added' : 'bookmark_add'}
              </span>
              <span>{isOnShelf ? 'Saved' : 'Save'}</span>
            </button>
            {onOpenNotebookForBook && (
              <button
                type="button"
                onClick={() => onOpenNotebookForBook(book.id)}
                className="inline-flex items-center gap-gutter-xs rounded-md border border-brass/50 bg-walnut-deep px-gutter-md py-gutter-xs font-label text-label-sm text-brass-light hover:bg-walnut-mid transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  edit_note
                </span>
                <span>Notebook</span>
              </button>
            )}
          </div>
        </div>

        {/* Collected External Edition & Sorted Wikipedia Brief */}
        {(() => {
          const brief = getBookPublicationBrief(book);
          const sortedAbout = externalInfo?.aboutBook || brief.aboutBook;
          const sortedYear = externalInfo?.publishedYear || brief.publishedYear;
          const sortedAuthor = externalInfo?.authorName || brief.authorName;
          const sortedAuthorBio = externalInfo?.authorBio || brief.authorNote;
          const sortedPublisher =
            externalInfo?.publishers && externalInfo.publishers.length > 0
              ? externalInfo.publishers.join(', ')
              : brief.publisher;

          return (
            <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-light-primary">
                  {loadingExternal
                    ? 'Collecting Wikipedia & archive data...'
                    : externalInfo?.source || 'Conservatory Reference Archive'}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  Published {sortedYear}
                </span>
              </div>

              <p className="font-body text-body-md text-light-on-surface leading-relaxed">
                <strong className="text-light-primary">About Book:</strong> {sortedAbout}
              </p>

              <p className="font-body text-body-sm text-light-on-surface tabular-nums">
                <strong className="text-light-primary">Published Year:</strong> {sortedYear}
                {sortedPublisher ? ` · Publisher: ${sortedPublisher}` : ''}
              </p>

              <p className="font-body text-body-sm text-light-on-surface leading-relaxed">
                <strong className="text-light-primary">Author:</strong> {sortedAuthor} —{' '}
                {sortedAuthorBio}
              </p>

              {bookmarkedPage && (
                <p className="font-mono text-mono-sm text-light-secondary">
                  Bookmarked at page {bookmarkedPage}
                </p>
              )}

              {(externalInfo?.wikipediaUrl ||
                externalInfo?.authorWikipediaUrl ||
                externalInfo?.openLibraryUrl) && (
                <div className="flex flex-wrap items-center gap-gutter-md pt-1 text-xs">
                  {externalInfo.wikipediaUrl && (
                    <a
                      href={externalInfo.wikipediaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-label text-label-sm text-light-primary underline hover:text-light-primary-container"
                    >
                      Book Wikipedia Entry
                    </a>
                  )}
                  {externalInfo.authorWikipediaUrl && (
                    <a
                      href={externalInfo.authorWikipediaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-label text-label-sm text-light-primary underline hover:text-light-primary-container"
                    >
                      Author Wikipedia Entry
                    </a>
                  )}
                  {externalInfo.openLibraryUrl && (
                    <a
                      href={externalInfo.openLibraryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-label text-label-sm text-light-primary underline hover:text-light-primary-container"
                    >
                      Open Library Record
                    </a>
                  )}
                </div>
              )}
            </div>
          );
        })()}

        {/* Extended Book Quiz Quick-Launch by Difficulty */}
        {onOpenQuizForBook && (
          <div className="rounded-lg border border-light-outline-variant bg-parchment/70 px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary">
                Extended Book Quiz
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                10-question assessment for this volume
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {(['easy', 'medium', 'hard'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onOpenQuizForBook(book.id, lvl)}
                  className={`rounded-md px-3 py-1 font-label text-label-sm capitalize transition-colors cursor-pointer ${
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
              {onOpenConceptsForBook && (
                <button
                  type="button"
                  onClick={() => onOpenConceptsForBook(book.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-brass/50 bg-parchment px-2.5 py-1 font-label text-label-sm text-walnut-deep hover:bg-parchment-edge cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    smart_display
                  </span>
                  <span>Videos</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Two Required Primary Actions: Read Book & View Location in Rack */}
        <footer className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
          <button
            type="button"
            onClick={() => onReadBook(book.id, savedPage)}
            className="inline-flex items-center justify-center gap-gutter-sm rounded-md bg-light-primary px-gutter-lg py-gutter-sm text-light-on-primary shadow-sm hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              menu_book
            </span>
            <span className="font-label text-label-lg">
              {savedPage > 1 ? `Resume p. ${savedPage}` : 'Read Book'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onLocateBook(book.id)}
            className="inline-flex items-center justify-center gap-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-lg py-gutter-sm text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              my_location
            </span>
            <span className="font-label text-label-lg">View Location in Rack</span>
          </button>
        </footer>
      </div>
    </div>
  );
};
