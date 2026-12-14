import React, { useEffect, useState } from 'react';
import { getStoryBeatForPage } from '../data/bookStoryArcs';
import { Book, ChapterItem } from '../data/libraryCatalog';
import { StoryPanelArt } from './StoryPanelArt';

interface Topic3DIllustrationProps {
  book: Book;
  chapter: ChapterItem;
  pageNum: number;
  subjectLabel?: string;
}

export const Topic3DIllustration: React.FC<Topic3DIllustrationProps> = ({
  book,
  chapter,
  pageNum,
  subjectLabel,
}) => {
  const story = getStoryBeatForPage(
    book.title,
    book.author,
    book.rackId,
    Math.max(1, chapter.number),
    chapter.title,
    chapter.subtitle,
    pageNum,
    chapter.page
  );

  const [imgFailed, setImgFailed] = useState(false);
  const [tilt, setTilt] = useState<{ rx: number; ry: number } | null>(null);

  useEffect(() => {
    setImgFailed(false);
  }, [story.coverArtwork, book.id, pageNum]);

  // Content pages (page 3+) display per-page story-matched 3D animated illustrations alternating artwork & vector scenes
  if (pageNum >= 3) {
    const useVector = pageNum % 2 === 0;
    return (
      <StoryPanelArt
        beat={story.beat}
        pageNum={pageNum}
        mode={book.rackId === 'comics' ? 'comic' : 'topic'}
        visualStyle={useVector ? 'vector' : story.beat.artworkSrc ? 'artwork' : 'vector'}
        motifOverride={useVector ? story.beat.replyMotif || story.beat.motif : story.beat.motif}
        bubblePosition={useVector ? 'bottom-right' : 'bottom-left'}
        variantSeed={chapter.number * 3 + pageNum * 5 + book.id.length}
      />
    );
  }

  // Comic Page 1 renders as an animated comic splash cover with inside Narrator Box + Hero Speech Balloon
  if (book.rackId === 'comics') {
    return (
      <StoryPanelArt
        beat={{
          ...story.beat,
          artworkSrc: story.coverArtwork,
          sceneTitle: `${book.title} · Opening Splash`,
          caption: `${story.worldTag} — ${story.beat.caption}`,
        }}
        pageNum={pageNum}
        mode="comic"
        visualStyle="artwork"
        bubblePosition="bottom-right"
        heightClass="h-80 sm:h-[380px]"
        variantSeed={chapter.number + book.id.length}
      />
    );
  }

  // Page 1 frontispiece displays the book's matched world/topic 3D artwork with live 3D parallax
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 12).toFixed(2)),
      ry: Number((nx * 14).toFixed(2)),
    });
  };

  return (
    <div
      className="topic-3d-viewport w-full select-none"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setTilt(null)}
    >
      <div
        style={
          tilt
            ? {
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.015)`,
              }
            : undefined
        }
        className="topic-3d-stage relative h-64 w-full overflow-hidden rounded-lg border border-brass/50 bg-walnut-deep shadow-lg"
      >
        {!imgFailed ? (
          <img
            src={story.coverArtwork}
            alt={`3D story frontispiece for ${book.title} by ${book.author}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="topic-3d-layer-bg h-full w-full object-cover"
          />
        ) : (
          <div className="topic-3d-layer-bg h-full w-full bg-gradient-to-br from-walnut-deep via-walnut-mid to-light-primary/60" />
        )}

        {/* Depth Layer 1: Subtle 3D Orbital Halo */}
        <div className="topic-3d-layer-mid pointer-events-none absolute inset-0" aria-hidden="true">
          <svg viewBox="0 0 320 180" className="w-full h-full">
            <g transform="translate(160,90)" className="topic-3d-spin-slow">
              <circle
                cx="0"
                cy="0"
                r="66"
                fill="none"
                stroke="#E6C98A"
                strokeOpacity="0.4"
                strokeWidth="1.2"
                strokeDasharray="4 6"
              />
            </g>
          </svg>
        </div>

        {/* Depth Layer 2: Soft Specular Sheen */}
        <div className="topic-3d-sheen pointer-events-none absolute inset-0" aria-hidden="true" />

        {/* Depth Layer 3: High-Contrast World Scrim */}
        <div className="topic-3d-layer-front pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent px-gutter-md pt-8 pb-gutter-sm text-parchment">
          <p className="font-mono text-mono-sm text-brass-light truncate">
            {story.worldTag} · Page 1
          </p>
          <p className="font-headline text-body-md text-parchment truncate">
            {subjectLabel || story.beat.sceneTitle}
          </p>
        </div>
      </div>
    </div>
  );
};
