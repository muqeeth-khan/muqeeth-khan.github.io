import React from 'react';
import { ALL_BOOKS, RACKS, SECTIONS } from '../data/libraryCatalog';
import { BrandLogo } from './BrandLogo';

export type LibraryView =
  | 'racks'
  | 'reading-room'
  | 'quiz'
  | 'concepts'
  | 'bookmarks'
  | 'floor-map'
  | 'my-shelf'
  | 'notebook'
  | 'help-desk';

interface SidebarProps {
  activeView: LibraryView;
  genreFilter: string;
  bookmarkCount: number;
  myShelfCount: number;
  notebookPointsCount: number;
  quizCompletedCount: number;
  openHelpTicketsCount: number;
  onSelectView: (view: LibraryView) => void;
  onSelectAllRacks: () => void;
  onSelectGenre: (genreId: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  genreFilter,
  bookmarkCount,
  myShelfCount,
  notebookPointsCount,
  quizCompletedCount,
  openHelpTicketsCount,
  onSelectView,
  onSelectAllRacks,
  onSelectGenre,
}) => {
  const navItems: Array<{
    view: LibraryView;
    icon: string;
    label: string;
    badge: string | number;
    isHighlight?: boolean;
  }> = [
    { view: 'racks', icon: 'shelves', label: 'All Racks', badge: ALL_BOOKS.length },
    { view: 'floor-map', icon: 'map', label: 'Floor Map', badge: RACKS.length },
    { view: 'reading-room', icon: 'menu_book', label: 'Reading Room', badge: 'Active', isHighlight: true },
    {
      view: 'quiz',
      icon: 'quiz',
      label: 'Quiz & AI Desk',
      badge: quizCompletedCount > 0 ? quizCompletedCount : 'AI',
      isHighlight: true,
    },
    {
      view: 'concepts',
      icon: 'smart_display',
      label: 'Concept Videos',
      badge: 'Verified',
      isHighlight: true,
    },
    { view: 'my-shelf', icon: 'collections_bookmark', label: 'My Shelf', badge: myShelfCount },
    {
      view: 'notebook',
      icon: 'edit_note',
      label: 'Saved Notebook',
      badge: notebookPointsCount > 0 ? notebookPointsCount : 'Notes',
      isHighlight: true,
    },
    { view: 'bookmarks', icon: 'bookmark', label: 'Bookmarks & Notes', badge: bookmarkCount },
    {
      view: 'help-desk',
      icon: 'support_agent',
      label: 'Help Desk',
      badge: openHelpTicketsCount > 0 ? openHelpTicketsCount : 'Help',
      isHighlight: true,
    },
  ];

  return (
    <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-light-outline-variant bg-light-surface-container-low p-gutter-lg flex flex-col gap-gutter-lg lg:min-h-screen">
      {/* Brand */}
      <div className="flex items-center justify-between gap-gutter-sm">
        <a
          href="#racks"
          onClick={(e) => {
            e.preventDefault();
            onSelectAllRacks();
          }}
          className="flex items-center gap-gutter-sm group"
        >
          <BrandLogo />
          <div className="min-w-0">
            <span className="block font-headline text-headline-md text-light-on-surface leading-none whitespace-nowrap">
              Gen-z Library
            </span>
            <span className="block font-label text-label-sm text-light-on-surface-variant mt-0.5">
              Conservatory Hall
            </span>
          </div>
        </a>
      </div>

      {/* Library Views */}
      <nav aria-label="Library sections" className="flex flex-col gap-gutter-xs">
        <span className="px-gutter-sm pb-gutter-xs font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
          Library Hall
        </span>
        {navItems.map((item) => {
          const isActive =
            item.view === 'racks'
              ? activeView === 'racks' && genreFilter === 'all'
              : activeView === item.view;
          return (
            <button
              key={item.view}
              type="button"
              onClick={() =>
                item.view === 'racks' ? onSelectAllRacks() : onSelectView(item.view)
              }
              className={`flex items-center justify-between rounded-md px-gutter-md py-gutter-sm text-left transition-colors cursor-pointer ${
                isActive
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface hover:bg-light-surface-container'
              }`}
            >
              <span className="flex items-center gap-gutter-sm min-w-0">
                <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="font-label text-label-lg whitespace-nowrap truncate">{item.label}</span>
              </span>
              <span
                className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                  isActive
                    ? 'opacity-90'
                    : item.isHighlight
                      ? 'text-light-secondary'
                      : 'text-light-on-surface-variant'
                }`}
              >
                {item.badge}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Genre Racks Filter */}
      <nav
        aria-label="Rack genres"
        className="flex flex-col gap-gutter-xs border-t border-light-outline-variant pt-gutter-md"
      >
        <span className="px-gutter-sm pb-gutter-xs font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
          Racks A–T by Discipline
        </span>
        <div className="flex flex-col gap-gutter-xs">
          {SECTIONS.map((sec) => {
            const secRacks = sec.rackIds
              .map((id) => RACKS.find((r) => r.id === id))
              .filter((r): r is NonNullable<typeof r> => Boolean(r));
            return (
              <div key={sec.id} className="flex flex-col gap-gutter-xs mt-gutter-xs first:mt-0">
                <span className="px-gutter-sm pt-gutter-xs font-mono text-[10px] uppercase tracking-wider text-light-secondary">
                  {sec.name}
                </span>
                {secRacks.map((r) => {
                  const active = activeView === 'racks' && genreFilter === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => onSelectGenre(r.id)}
                      className={`flex items-center justify-between rounded-md px-gutter-md py-gutter-xs text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-light-surface-variant text-light-primary font-semibold'
                          : 'text-light-on-surface hover:bg-light-surface-container'
                      }`}
                    >
                      <span className="flex items-center gap-gutter-sm truncate min-w-0">
                        <span className="font-mono text-mono-sm text-light-secondary shrink-0">{r.code}</span>
                        <span className="font-label text-label-sm truncate">{r.name}</span>
                      </span>
                      <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant shrink-0">
                        {r.books.length}
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </nav>
    </aside>
  );
};
