import React, { useEffect, useState } from 'react';
import { StoryMotif, StoryPageBeat } from '../data/bookStoryArcs';
import { ComicSceneIllustrations } from './ComicSceneIllustrations';

interface StoryPanelArtProps {
  beat: StoryPageBeat;
  pageNum: number;
  variantSeed?: number;
  mode?: 'comic' | 'topic';
  visualStyle?: 'artwork' | 'vector';
  motifOverride?: StoryMotif;
  bubblePosition?: 'bottom-left' | 'bottom-right';
  dialogueText?: string;
  heightClass?: string;
  showCaptionBox?: boolean;
}

export const StoryPanelArt: React.FC<StoryPanelArtProps> = ({
  beat,
  pageNum,
  variantSeed = 0,
  mode = 'topic',
  visualStyle = 'vector',
  motifOverride,
  bubblePosition = 'bottom-left',
  dialogueText,
  heightClass = 'h-64',
  showCaptionBox = true,
}) => {
  const [skyTop, skyBottom, accent, glow] = beat.palette;
  const [imgFailed, setImgFailed] = useState(false);
  const [tilt, setTilt] = useState<{ rx: number; ry: number } | null>(null);

  useEffect(() => {
    setImgFailed(false);
  }, [beat.artworkSrc, pageNum]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 8).toFixed(2)),
      ry: Number((nx * 10).toFixed(2)),
    });
  };

  const activeDialogue = dialogueText || beat.dialogue;
  const activeMotif = motifOverride || beat.motif;
  const showImageArtwork = visualStyle === 'artwork' && Boolean(beat.artworkSrc) && !imgFailed;

  return (
    <div
      className="topic-3d-viewport w-full select-none"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setTilt(null)}
    >
      <div
        style={{
          background: `linear-gradient(155deg, ${skyTop} 0%, ${skyBottom} 100%)`,
          transform: tilt
            ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.01)`
            : undefined,
        }}
        className={`topic-3d-stage relative ${heightClass} w-full overflow-hidden rounded-lg border-2 border-[#191C1A] shadow-[4px_4px_0_#191C1A]`}
      >
        {/* Depth Layer 0 & 1: Animated Anime/Comic Artwork OR Bespoke 3D Story Scene */}
        {showImageArtwork ? (
          <>
            <img
              src={beat.artworkSrc}
              alt={`${beat.sceneTitle} — Page ${pageNum}`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="comic-pan-animate absolute inset-0 h-full w-full object-cover"
            />
            {mode === 'comic' && (
              <>
                <div className="comic-speedlines pointer-events-none absolute inset-0" aria-hidden="true" />
                <div className="comic-halftone pointer-events-none absolute inset-0" aria-hidden="true" />
              </>
            )}
          </>
        ) : (
          <>
            <div
              style={{
                background: `radial-gradient(circle at 68% 28%, ${glow}33 0%, transparent 58%)`,
              }}
              className="topic-3d-layer-bg absolute inset-0"
              aria-hidden="true"
            />
            <div className="topic-3d-layer-mid absolute inset-0">
              <ComicSceneIllustrations
                motif={activeMotif}
                accent={accent}
                glow={glow}
                seed={pageNum + variantSeed}
              />
            </div>
            {mode === 'comic' && (
              <div className="comic-speedlines pointer-events-none absolute inset-0 opacity-65" aria-hidden="true" />
            )}
          </>
        )}

        {/* Depth Layer 2: Soft Specular Sheen */}
        <div className="topic-3d-sheen pointer-events-none absolute inset-0" aria-hidden="true" />

        {mode === 'comic' ? (
          <>
            {/* Top-Left Parchment Narrator Caption Box INSIDE Comic Panel */}
            {showCaptionBox && (
              <div className="topic-3d-layer-front pointer-events-none absolute top-2.5 left-2.5 max-w-[68%] rounded border-2 border-[#191C1A] bg-[#F7E6A8]/95 px-2.5 py-1.5 shadow-[2px_2px_0_#191C1A]">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#191C1A] truncate">
                  {beat.sceneTitle} · P.{pageNum}
                </p>
                <p className="font-body text-[11px] leading-snug font-semibold text-[#191C1A] line-clamp-2">
                  {beat.caption}
                </p>
              </div>
            )}

            {/* Top-Right Angled Comic SFX Stamp */}
            <div className="topic-3d-layer-front pointer-events-none absolute top-2.5 right-2.5 -rotate-2 rounded border-2 border-[#191C1A] bg-[#FE8357] px-2 py-0.5 font-display text-label-sm font-bold tracking-wide text-[#191C1A] shadow-[2px_2px_0_#191C1A]">
              {beat.sfx}
            </div>

            {/* Bottom Inside-Image Comic Speech Balloon with SVG Pointer Tail */}
            <div
              className={`topic-3d-layer-front pointer-events-none absolute bottom-3 ${
                bubblePosition === 'bottom-right' ? 'right-3 items-end' : 'left-3 items-start'
              } flex flex-col max-w-[84%]`}
            >
              <svg
                viewBox="0 0 24 14"
                className={`h-3 w-5 -mb-[2px] z-10 ${
                  bubblePosition === 'bottom-right' ? 'mr-6' : 'ml-6'
                }`}
                aria-hidden="true"
              >
                <path
                  d="M2 14 L10 2 L20 14 Z"
                  fill="#FFFDF7"
                  stroke="#191C1A"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                <path d="M4 14 L18 14" stroke="#FFFDF7" strokeWidth="3" />
              </svg>
              <div className="rounded-[18px] border-2 border-[#191C1A] bg-[#FFFDF7]/95 px-3.5 py-2 shadow-[3px_3px_0_#191C1A]">
                <p className="font-body text-xs sm:text-[13px] font-bold leading-snug text-[#191C1A] line-clamp-3">
                  {activeDialogue}
                </p>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="topic-3d-layer-front pointer-events-none absolute top-3 right-3 rounded bg-light-secondary px-gutter-sm py-0.5 font-display text-label-sm text-light-on-secondary shadow">
              {beat.sfx}
            </div>
            <div className="topic-3d-layer-front pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-gutter-md pt-8 pb-gutter-sm text-parchment">
              <p className="font-mono text-mono-sm text-brass-light truncate">
                {beat.sceneTitle} · Page {pageNum}
              </p>
              <p className="font-body text-body-md text-parchment line-clamp-2">{beat.caption}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
