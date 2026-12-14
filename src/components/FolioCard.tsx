import React from 'react';
import { Book } from '../data/libraryCatalog';

interface FolioCardProps {
  book: Book;
  savedPage: number;
  customSub?: string;
  note?: string;
  notebookPointsCount?: number;
  onUpdateNote?: (note: string) => void;
  onOpenReader: (bookId: string, page: number) => void;
  onLocateBook: (bookId: string) => void;
  onOpenNotebook?: (bookId: string) => void;
  onRemoveBookmark?: () => void;
}

export const FolioCard: React.FC<FolioCardProps> = ({
  book,
  savedPage,
  customSub,
  note,
  notebookPointsCount,
  onUpdateNote,
  onOpenReader,
  onLocateBook,
  onOpenNotebook,
  onRemoveBookmark,
}) => {
  const pct = savedPage > 1 ? Math.max(1, Math.round((savedPage / book.pages) * 100)) : 0;
  const subText =
    customSub ||
    `${book.author} · ${book.pages} pages${savedPage > 1 ? ` · p. ${savedPage} (${pct}%)` : ''}`;

  return (
    <article className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
      <div className="flex flex-col gap-gutter-md">
        <header className="flex items-start justify-between gap-gutter-sm">
          <div className="flex items-start gap-gutter-md min-w-0">
            <div
              style={{ backgroundColor: book.color }}
              className="h-16 w-6 shrink-0 rounded-sm border border-walnut-deep shadow-sm"
            />
            <div className="min-w-0">
              <span className="font-mono text-mono-sm text-light-secondary block">
                Rack {book.rackCode} · Shelf {book.shelf} · Spot {book.spot}
              </span>
              <h3 className="font-headline text-title-md text-light-on-surface truncate">
                {book.title}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">{subText}</p>
            </div>
          </div>
          {onRemoveBookmark && (
            <button
              type="button"
              onClick={onRemoveBookmark}
              aria-label={`Remove bookmark for ${book.title}`}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          )}
        </header>

        {onUpdateNote && (
          <div className="rounded-md border border-parchment-edge bg-parchment/70 p-gutter-sm">
            <label
              htmlFor={`note-${book.id}`}
              className="block font-label text-label-sm text-light-on-surface-variant mb-1"
            >
              Reading Note
            </label>
            <textarea
              id={`note-${book.id}`}
              rows={2}
              value={note || ''}
              onChange={(e) => onUpdateNote(e.target.value)}
              placeholder="Add a margin note for this volume..."
              className="w-full resize-none rounded border border-parchment-edge bg-light-surface-container-lowest px-2 py-1.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
            />
          </div>
        )}
      </div>

      <footer className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
        <button
          type="button"
          onClick={() => onOpenReader(book.id, savedPage)}
          className="flex-1 rounded-md bg-light-primary px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-primary hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
        >
          {savedPage > 1 ? `Resume p. ${savedPage}` : 'Read Book'}
        </button>
        {onOpenNotebook && (
          <button
            type="button"
            onClick={() => onOpenNotebook(book.id)}
            className="inline-flex items-center justify-center gap-1 rounded-md border border-brass/50 bg-parchment px-gutter-md py-gutter-sm font-label text-label-sm text-walnut-deep hover:bg-parchment-edge transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              edit_note
            </span>
            <span>
              Notebook{notebookPointsCount && notebookPointsCount > 0 ? ` (${notebookPointsCount})` : ''}
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={() => onLocateBook(book.id)}
          className="flex-1 rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer whitespace-nowrap"
        >
          Rack Location
        </button>
      </footer>
    </article>
  );
};
