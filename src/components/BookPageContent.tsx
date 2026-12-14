import React, { useEffect, useState } from 'react';
import {
  type AiBookPageData,
  type ExternalBookInfo,
  fetchAiBookPageContent,
} from '../api/libraryClient';
import {
  buildUniqueGeographyPageData,
  buildUniquePageStudyData,
  buildUniquePoetryPageData,
} from '../data/bookPageContentEngine';
import { getBookPublicationBrief } from '../data/bookPublicationData';
import { getStoryBeatForPage } from '../data/bookStoryArcs';
import { type Book, type ChapterItem, getBookChapters } from '../data/libraryCatalog';
import { StoryPanelArt } from './StoryPanelArt';
import { Topic3DIllustration } from './Topic3DIllustration';

interface BookPageContentProps {
  book: Book;
  pageNum: number;
  externalInfo?: ExternalBookInfo | null;
  onJumpToPage: (pageNum: number) => void;
}

const ChapterTransitionFooter: React.FC<{
  activeCh: ChapterItem;
  nextCh: ChapterItem | null;
  pageNum: number;
  totalPages: number;
  onJumpToPage: (pageNum: number) => void;
}> = ({ activeCh, nextCh, pageNum, totalPages, onJumpToPage }) => {
  if (pageNum !== activeCh.endPage) return null;

  if (!nextCh) {
    return (
      <div className="mt-gutter-sm rounded-md border border-brass/50 bg-parchment-edge/60 px-gutter-md py-gutter-xs flex items-center justify-between gap-2">
        <span className="font-label text-label-sm text-walnut-deep">
          Conclusion of {activeCh.title}
        </span>
        <span className="font-mono text-mono-sm text-light-secondary">
          Final Page {totalPages}
        </span>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onJumpToPage(nextCh.page)}
      className="mt-gutter-sm w-full rounded-md border border-brass/55 bg-parchment-edge/65 px-gutter-md py-gutter-xs flex items-center justify-between gap-2 text-left hover:bg-parchment-edge transition-colors cursor-pointer"
    >
      <span className="font-label text-label-sm text-walnut-deep truncate">
        End of {activeCh.title} · Next: {nextCh.title}
      </span>
      <span className="font-mono text-mono-sm text-light-primary shrink-0">
        Page {nextCh.page} →
      </span>
    </button>
  );
};

const AiPageExpansionBox: React.FC<{
  bookId: string;
  pageNum: number;
  focusTopic: string;
}> = ({ bookId, pageNum, focusTopic }) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AiBookPageData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, [bookId, pageNum]);

  const handleLoad = async () => {
    setLoading(true);
    setError(null);
    const res = await fetchAiBookPageContent(bookId, pageNum, focusTopic);
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setData(res.data);
  };

  if (data) {
    return (
      <div className="rounded-md border border-brass/60 bg-walnut-deep text-parchment p-gutter-md flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-mono-sm uppercase tracking-wider text-brass-light">
            AI Deep Folio · {data.sectionTitle}
          </span>
          <span className="font-mono text-[10px] text-parchment-edge">
            {data.cached ? 'Cached' : 'Live'}
          </span>
        </div>
        <p className="font-body text-body-md text-parchment leading-relaxed">{data.deepNote}</p>
        {data.workedExample && (
          <p className="font-body text-body-md text-parchment-edge leading-relaxed">
            <strong className="text-brass-light">Book Example:</strong> {data.workedExample}
          </p>
        )}
        {data.keyFact && (
          <p className="font-mono text-mono-sm text-brass-light pt-0.5">{data.keyFact}</p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        disabled={loading}
        onClick={() => void handleLoad()}
        className="self-start inline-flex items-center gap-1.5 rounded border border-brass/55 bg-parchment-edge/60 px-2.5 py-1 font-label text-label-sm text-walnut-deep hover:bg-parchment-edge disabled:opacity-60 cursor-pointer transition-colors"
      >
        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
          {loading ? 'progress_activity' : 'auto_awesome'}
        </span>
        <span>
          {loading ? `Loading AI Notes for p.${pageNum}...` : `Expand p.${pageNum} with AI Notes`}
        </span>
      </button>
      {error && (
        <p className="font-body text-label-sm text-rose-800">{error}</p>
      )}
    </div>
  );
};

export const BookPageContent: React.FC<BookPageContentProps> = ({
  book,
  pageNum,
  externalInfo,
  onJumpToPage,
}) => {
  if (pageNum < 1 || pageNum > book.pages) {
    return (
      <div className="h-full flex items-center justify-center text-light-on-surface-variant font-label text-label-sm">
        End of Volume · {book.pages} Pages
      </div>
    );
  }

  const chapters = getBookChapters(book);
  const activeChIndex = chapters.findIndex(
    (c) => pageNum >= c.page && pageNum <= c.endPage
  );
  const activeCh = activeChIndex >= 0 ? chapters[activeChIndex] : chapters[2];
  const nextCh =
    activeChIndex >= 0 && activeChIndex + 1 < chapters.length
      ? chapters[activeChIndex + 1]
      : null;
  const isChapterStart = activeCh.number > 0 && pageNum === activeCh.page;

  const pubBrief = getBookPublicationBrief(book);
  const sortedAbout = externalInfo?.aboutBook || pubBrief.aboutBook;
  const sortedYear = externalInfo?.publishedYear || pubBrief.publishedYear;
  const sortedAuthor = externalInfo?.authorName || pubBrief.authorName;
  const sortedAuthorBio = externalInfo?.authorBio || pubBrief.authorNote;
  const sortedPublisher =
    externalInfo?.publishers && externalInfo.publishers.length > 0
      ? externalInfo.publishers[0]
      : pubBrief.publisher;

  // Page 1: Title, Call Coordinates, Publication Year, Author & Animated 3D Frontispiece
  if (pageNum === 1) {
    const firstTopicChapter = chapters.find((c) => c.number > 0) || activeCh;
    return (
      <>
        <div className="flex flex-col items-center justify-center text-center h-full gap-gutter-md py-gutter-md">
          <span className="font-mono text-mono-sm uppercase tracking-widest text-light-secondary">
            Gen-z Library Edition
          </span>
          <div className="w-16 h-0.5 bg-brass" />
          <h3 className="font-display text-headline-lg text-light-on-surface text-balance">
            {book.title}
          </h3>
          <p className="font-body text-body-lg text-light-on-surface-variant">
            by {sortedAuthor} · Published {sortedYear}
          </p>

          <div className={`w-full my-1 text-left ${book.rackId === 'comics' ? 'max-w-lg' : 'max-w-md'}`}>
            <Topic3DIllustration
              book={book}
              chapter={firstTopicChapter}
              pageNum={1}
              subjectLabel={book.rackName}
            />
          </div>

          <div className="rounded-lg border border-parchment-edge bg-light-surface-container-low px-gutter-lg py-gutter-md max-w-md w-full text-left flex flex-col gap-1">
            <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
              Call No: RACK-{book.rackCode} · SH-{book.shelf} · SP-{book.spot}
            </p>
            <p className="font-label text-label-sm text-light-on-surface-variant">
              {book.rackName} · {book.pages} Pages · Published {sortedYear}
              {sortedPublisher ? ` · ${sortedPublisher}` : ''}
            </p>
          </div>

          {externalInfo?.firstSentence && (
            <blockquote className="max-w-md italic font-headline text-body-md text-light-on-surface-variant border-t border-parchment-edge pt-gutter-sm">
              “{externalInfo.firstSentence}”
            </blockquote>
          )}
        </div>
        <div className="text-center font-mono text-mono-sm text-light-on-surface-variant">
          Page 1 of {book.pages}
        </div>
      </>
    );
  }

  // Page 2: Table of Contents (All Chapters) + External Edition Brief
  if (pageNum === 2) {
    const bodyChapters = chapters.filter((c) => c.number > 0);
    const isComicBook = book.rackId === 'comics';
    const pageTwoStory = isComicBook
      ? getStoryBeatForPage(
          book.title,
          book.author,
          book.rackId,
          1,
          bodyChapters[0]?.title || activeCh.title,
          bodyChapters[0]?.subtitle || activeCh.subtitle,
          2,
          1
        )
      : null;

    return (
      <>
        <div className="flex flex-col gap-gutter-md">
          <div className="border-b border-parchment-edge pb-gutter-sm">
            <span className="font-mono text-mono-sm text-light-secondary uppercase">
              Table of Contents · {bodyChapters.length} Chapters
            </span>
            <h4 className="font-headline text-headline-md text-light-on-surface">{book.title}</h4>
          </div>

          <div className="flex flex-col gap-1">
            {bodyChapters.map((ch) => (
              <button
                key={ch.title}
                type="button"
                onClick={() => onJumpToPage(ch.page)}
                className={`flex items-center justify-between rounded px-gutter-sm ${
                  isComicBook ? 'py-1' : 'py-1.5'
                } text-left hover:bg-parchment-edge/60 transition-colors cursor-pointer`}
              >
                <div className="min-w-0 pr-2">
                  <span className="block font-body text-body-md font-semibold text-light-on-surface truncate">
                    {ch.title}
                  </span>
                  <span className="block font-label text-label-sm text-light-on-surface-variant truncate">
                    {ch.subtitle}
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-light-primary shrink-0 tabular-nums">
                  pp. {ch.page}–{ch.endPage}
                </span>
              </button>
            ))}
          </div>

          {pageTwoStory && (
            <div className="pt-1">
              <StoryPanelArt
                beat={pageTwoStory.beat}
                pageNum={2}
                mode="comic"
                visualStyle={pageTwoStory.beat.artworkSrc ? 'artwork' : 'vector'}
                motifOverride={pageTwoStory.beat.replyMotif || pageTwoStory.beat.motif}
                bubblePosition="bottom-left"
                heightClass="h-60"
                variantSeed={book.id.length + 2}
              />
            </div>
          )}

          <div className="rounded-md border border-parchment-edge bg-light-surface-container-low p-gutter-md flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 border-b border-parchment-edge/70 pb-1">
              <span className="font-mono text-mono-sm text-light-primary">
                Wikipedia &amp; Publication Brief · {externalInfo?.source || 'Conservatory Archive'}
              </span>
              {externalInfo?.isbn && (
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  ISBN {externalInfo.isbn}
                </span>
              )}
            </div>
            <p className="font-body text-body-sm text-light-on-surface leading-relaxed">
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
          </div>
        </div>
        <div className="text-right font-mono text-mono-sm text-light-on-surface-variant">
          Page 2 of {book.pages}
        </div>
      </>
    );
  }

  const chapterHeader = (
    <div className="flex flex-col gap-1 border-b border-parchment-edge pb-gutter-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="font-label text-label-sm text-light-on-surface-variant truncate">
          {activeCh.title}
        </span>
        <span className="font-mono text-mono-sm text-light-secondary shrink-0 tabular-nums">
          Page {pageNum} of {book.pages}
        </span>
      </div>
      {isChapterStart && (
        <div className="pt-1 pb-1">
          <span className="block font-mono text-mono-sm uppercase tracking-wider text-light-primary">
            Chapter {activeCh.number}
          </span>
          <h4 className="font-display text-headline-md text-light-on-surface">{activeCh.title}</h4>
          <p className="font-body text-body-md text-light-on-surface-variant italic">
            {activeCh.subtitle}
          </p>
        </div>
      )}
    </div>
  );

  // Comics & Manga — 2 distinct animated comic panels + book-specific story commentary strip
  if (book.rackId === 'comics') {
    const story = getStoryBeatForPage(
      book.title,
      book.author,
      book.rackId,
      Math.max(1, activeCh.number),
      activeCh.title,
      activeCh.subtitle,
      pageNum,
      activeCh.page
    );
    const comicStudy = buildUniquePageStudyData(book, activeCh, pageNum, externalInfo);

    return (
      <>
        <div className="flex flex-col gap-gutter-sm h-full">
          {chapterHeader}
          <div className="flex items-center justify-between">
            <span className="font-mono text-mono-sm text-light-secondary">
              SCENE {activeCh.number}.{pageNum} · {book.title.toUpperCase()}
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant truncate ml-2">
              {story.worldTag}
            </span>
          </div>

          <StoryPanelArt
            beat={story.beat}
            pageNum={pageNum}
            mode="comic"
            visualStyle={story.beat.artworkSrc ? 'artwork' : 'vector'}
            bubblePosition="bottom-left"
            dialogueText={story.beat.dialogue}
            heightClass="h-72"
            variantSeed={activeCh.number * 5 + pageNum * 3 + book.id.length}
          />

          <StoryPanelArt
            beat={{
              ...story.beat,
              sceneTitle: comicStudy.heading,
              caption: story.beat.replyDialogue || activeCh.subtitle,
            }}
            pageNum={pageNum}
            mode="comic"
            visualStyle="vector"
            motifOverride={story.beat.replyMotif || story.beat.motif}
            bubblePosition="bottom-right"
            dialogueText={story.beat.replyDialogue || story.beat.dialogue}
            heightClass="h-64"
            variantSeed={activeCh.number * 7 + pageNum * 11 + book.id.length}
          />

          {/* Book-Specific Story Analysis Strip */}
          <div className="rounded-md border border-parchment-edge bg-light-surface-container-low px-gutter-md py-gutter-sm">
            <span className="block font-mono text-mono-sm text-light-primary">
              {comicStudy.sectionCode} · {comicStudy.bookFocusTag}
            </span>
            <p className="font-body text-body-md text-light-on-surface mt-0.5 leading-snug">
              {comicStudy.paragraphs[1]}
            </p>
            {comicStudy.archiveExcerpt && (
              <div className="mt-1 border-t border-parchment-edge/70 pt-1">
                <span className="block font-mono text-mono-sm text-light-secondary tabular-nums">
                  Published {sortedYear} · Author: {sortedAuthor}
                </span>
                <p className="font-body text-label-sm text-light-on-surface-variant line-clamp-2">
                  {comicStudy.archiveExcerpt}
                </p>
              </div>
            )}
          </div>

          <AiPageExpansionBox
            bookId={book.id}
            pageNum={pageNum}
            focusTopic={story.beat.sceneTitle}
          />

          <ChapterTransitionFooter
            activeCh={activeCh}
            nextCh={nextCh}
            pageNum={pageNum}
            totalPages={book.pages}
            onJumpToPage={onJumpToPage}
          />
        </div>
        <div className="text-right font-mono text-mono-sm text-light-on-surface-variant">
          Page {pageNum}
        </div>
      </>
    );
  }

  // Poetry & Classics — 36+ distinct cantos × 17 prosody lenses + book commentary
  if (book.rackId === 'poetry') {
    const poetry = buildUniquePoetryPageData(book, activeCh, pageNum);
    const study = buildUniquePageStudyData(book, activeCh, pageNum, externalInfo);
    return (
      <>
        <div className="flex flex-col justify-between h-full gap-gutter-md">
          {chapterHeader}
          <Topic3DIllustration
            book={book}
            chapter={activeCh}
            pageNum={pageNum}
            subjectLabel={`${poetry.form} · ${activeCh.title}`}
          />
          <div className="flex flex-col justify-center items-center text-center gap-gutter-sm py-1">
            <span className="font-mono text-mono-sm text-light-secondary uppercase">
              {poetry.form} · {poetry.meter} · {study.sectionCode}
            </span>
            <h4 className="font-headline text-title-md text-light-on-surface">{book.title}</h4>
            <div className="font-headline text-body-lg italic text-light-on-surface leading-loose max-w-md">
              {poetry.lines.map((line, i) => (
                <React.Fragment key={i}>
                  {i === 0 ? `“${line}` : line}
                  {i === poetry.lines.length - 1 ? '”' : <br />}
                </React.Fragment>
              ))}
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              {poetry.commentary}
            </p>
          </div>

          <div className="rounded-md border border-parchment-edge bg-light-surface-container-low p-gutter-md flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-primary">
              Prosody Lens: {poetry.scansionFocus}
            </span>
            <p className="font-body text-body-md text-light-on-surface">{poetry.poetNote}</p>
            <p className="font-body text-label-sm text-light-on-surface-variant">
              {poetry.studyPrompt}
            </p>
            {study.archiveExcerpt && (
              <div className="border-t border-parchment-edge pt-1 mt-1">
                <span className="block font-mono text-mono-sm text-light-secondary tabular-nums">
                  {book.title} · Published {sortedYear} · Author: {sortedAuthor}
                </span>
                <p className="font-body text-label-sm text-light-on-surface-variant line-clamp-3">
                  {study.archiveExcerpt}
                </p>
              </div>
            )}
          </div>

          <AiPageExpansionBox
            bookId={book.id}
            pageNum={pageNum}
            focusTopic={`${poetry.form} — ${poetry.scansionFocus}`}
          />

          <ChapterTransitionFooter
            activeCh={activeCh}
            nextCh={nextCh}
            pageNum={pageNum}
            totalPages={book.pages}
            onJumpToPage={onJumpToPage}
          />
        </div>
        <div className="text-center font-mono text-mono-sm text-light-on-surface-variant">
          Page {pageNum} of {book.pages}
        </div>
      </>
    );
  }

  // Geography & Atlases — 32+ world basins + unique elevation transect SVG + field survey
  if (book.rackId === 'geography') {
    const geo = buildUniqueGeographyPageData(book, activeCh, pageNum);
    const study = buildUniquePageStudyData(book, activeCh, pageNum, externalInfo);

    return (
      <>
        <div className="flex flex-col gap-gutter-sm">
          {chapterHeader}
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="font-headline text-title-md text-light-on-surface">{geo.region}</h4>
            <span className="font-mono text-mono-sm text-light-secondary">{study.sectionCode}</span>
          </div>

          <Topic3DIllustration
            book={book}
            chapter={activeCh}
            pageNum={pageNum}
            subjectLabel={geo.region}
          />

          <div className="rounded-lg border border-parchment-edge bg-light-surface-container-low p-gutter-sm">
            <svg viewBox="0 0 320 110" className="w-full h-32" aria-hidden="true">
              <path
                d={`M10 92 Q 75 ${geo.ridgeY1}, ${geo.peakX} ${geo.peakY} T 310 ${geo.ridgeY2}`}
                fill="none"
                stroke="#013A29"
                strokeWidth="2.2"
              />
              <path
                d={`M10 100 Q 95 ${geo.ridgeY1 + 22}, ${geo.peakX + 15} ${geo.peakY + 24} T 310 ${Math.min(98, geo.ridgeY2 + 18)}`}
                fill="none"
                stroke="#A23E18"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <circle cx={geo.peakX} cy={geo.peakY} r="4.5" fill="#B58938" />
              <circle cx="285" cy="24" r="14" fill="none" stroke="#3B2416" strokeWidth="1.2" />
              <path d="M285 13 L285 35 M274 24 L296 24" stroke="#3B2416" strokeWidth="1.2" />
            </svg>
            <p className="font-mono text-mono-sm text-light-primary text-center mt-1">
              {geo.coordinates} · {geo.elevationProfile}
            </p>
          </div>

          <p className="font-body text-body-md text-light-on-surface leading-relaxed">
            <strong>{geo.climate}:</strong> {geo.narrative}
          </p>

          <p className="font-body text-body-md text-light-on-surface-variant">
            {geo.fieldTask}
          </p>

          {study.archiveExcerpt && (
            <div className="rounded-md border border-parchment-edge bg-light-surface-container-low p-gutter-sm">
              <span className="block font-mono text-mono-sm text-light-secondary mb-0.5 tabular-nums">
                {book.title} · Published {sortedYear} · Author: {sortedAuthor}
              </span>
              <p className="font-body text-body-md text-light-on-surface-variant line-clamp-3">
                {study.archiveExcerpt}
              </p>
            </div>
          )}

          <AiPageExpansionBox
            bookId={book.id}
            pageNum={pageNum}
            focusTopic={`${geo.region} (${geo.basinOrTectonics})`}
          />

          <ChapterTransitionFooter
            activeCh={activeCh}
            nextCh={nextCh}
            pageNum={pageNum}
            totalPages={book.pages}
            onJumpToPage={onJumpToPage}
          />
        </div>
        <div className="flex justify-between font-mono text-mono-sm text-light-on-surface-variant pt-gutter-sm">
          <span className="truncate">{book.author}</span>
          <span>Page {pageNum}</span>
        </div>
      </>
    );
  }

  // All 17 Remaining Academic, Technical, Fiction, History, Philosophy, Medicine, Arts, Space, Economics & Research Books
  const study = buildUniquePageStudyData(book, activeCh, pageNum, externalInfo);

  return (
    <>
      <div className="flex flex-col gap-gutter-md">
        {chapterHeader}

        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-mono-sm text-light-secondary">
            {study.sectionCode} · {study.bookFocusTag}
          </span>
          <h4 className="font-headline text-title-lg text-light-on-surface leading-snug">
            {study.heading}
          </h4>
        </div>

        <Topic3DIllustration
          book={book}
          chapter={activeCh}
          pageNum={pageNum}
          subjectLabel={study.heading}
        />

        {study.paragraphs.map((para, idx) => (
          <p
            key={idx}
            className="font-body text-body-md text-light-on-surface leading-relaxed"
          >
            {idx === 0 && (
              <span className="float-left mr-2 font-display text-display-lg leading-none text-light-primary">
                {para.charAt(0)}
              </span>
            )}
            {idx === 0 ? para.slice(1) : para}
          </p>
        ))}

        {/* Unique Worked Derivation / Case Analysis Card */}
        <div className="rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex flex-col gap-1.5">
          <span className="block font-label text-label-sm text-light-primary">
            {study.dataCardLabel}
          </span>
          <span className="block font-headline text-title-md text-light-on-surface">
            {study.dataCardTitle}
          </span>
          <p className="font-body text-body-md text-light-on-surface whitespace-pre-line leading-relaxed">
            {study.dataCardBody}
          </p>
          <code className="block rounded bg-parchment px-gutter-sm py-1 font-mono text-mono-sm text-light-primary border border-parchment-edge">
            {study.dataCardResult}
          </code>
        </div>

        {study.archiveExcerpt && (
          <div className="rounded-md border border-parchment-edge bg-light-surface-container-low p-gutter-sm">
            <span className="block font-mono text-mono-sm text-light-secondary mb-0.5 tabular-nums">
              {book.title} · Published {sortedYear} · Author: {sortedAuthor}
            </span>
            <p className="font-body text-body-md text-light-on-surface-variant line-clamp-4">
              {study.archiveExcerpt}
            </p>
          </div>
        )}

        <p className="font-body text-body-md text-light-on-surface-variant italic border-l-2 border-brass pl-gutter-sm">
          {study.studyPrompt}
        </p>

        <AiPageExpansionBox
          bookId={book.id}
          pageNum={pageNum}
          focusTopic={study.heading}
        />

        <ChapterTransitionFooter
          activeCh={activeCh}
          nextCh={nextCh}
          pageNum={pageNum}
          totalPages={book.pages}
          onJumpToPage={onJumpToPage}
        />
      </div>
      <div className="flex justify-between font-mono text-mono-sm text-light-on-surface-variant pt-gutter-md">
        <span className="truncate">{book.title}</span>
        <span>Page {pageNum}</span>
      </div>
    </>
  );
};
