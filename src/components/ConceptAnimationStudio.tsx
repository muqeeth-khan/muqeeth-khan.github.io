import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  type ConceptAnimationScene,
  type ConceptVisualMode,
  type VerifiedConceptVideoPayload,
  verifyConceptWithAi,
} from '../api/libraryClient';
import {
  CURATED_CONCEPT_VIDEOS,
  type CuratedConceptVideo,
} from '../data/conceptAnimations';

interface ConceptAnimationStudioProps {
  initialConceptId?: string;
  initialBookId?: string;
  onOpenReaderById?: (bookId: string) => void;
  onLaunchTopicQuiz?: (params: { bookId?: string; rackId?: string; topic?: string }) => void;
}

interface ActiveConceptDeck {
  id: string;
  title: string;
  discipline: string;
  difficultyBadge: string;
  verifiedStatus: string;
  whyItIsTough: string;
  commonMisconception: string;
  verifiedExplanation: string;
  governingFormula: string;
  visualMode: ConceptVisualMode;
  bookId: string;
  bookTitle: string;
  rackId?: string;
  scenes: ConceptAnimationScene[];
  paramConfig: {
    label: string;
    unit: string;
    min: number;
    max: number;
    step: number;
    defaultValue: number;
  };
  externalReference?: { label: string; url: string };
  isAiVerified?: boolean;
  latencyMs?: number;
}

function toDeckFromCurated(c: CuratedConceptVideo): ActiveConceptDeck {
  return {
    id: c.id,
    title: c.title,
    discipline: c.discipline,
    difficultyBadge: c.difficultyBadge,
    verifiedStatus: c.verifiedStatus,
    whyItIsTough: c.whyItIsTough,
    commonMisconception: c.commonMisconception,
    verifiedExplanation: c.verifiedExplanation,
    governingFormula: c.governingFormula,
    visualMode: c.visualMode,
    bookId: c.bookId,
    bookTitle: c.bookTitle,
    rackId: c.rackId,
    scenes: c.scenes,
    paramConfig: c.paramConfig,
    externalReference: c.externalReference,
    isAiVerified: false,
  };
}

function defaultParamForVisualMode(mode: ConceptVisualMode) {
  switch (mode) {
    case 'fourier-waves':
      return { label: 'Harmonics N', unit: 'terms', min: 1, max: 15, step: 1, defaultValue: 5 };
    case 'graph-path':
      return { label: 'Shortcut Edge Weight', unit: 'cost', min: -6, max: 8, step: 1, defaultValue: -3 };
    case 'carnot-cycle':
      return { label: 'Hot Temp T_H', unit: 'K', min: 400, max: 1200, step: 50, defaultValue: 750 };
    case 'quantum-slit':
      return { label: 'Slit Separation d', unit: 'µm', min: 20, max: 120, step: 5, defaultValue: 65 };
    case 'mohr-stress':
      return { label: 'Cut Plane Angle θ', unit: '°', min: 0, max: 180, step: 5, defaultValue: 30 };
    case 'phasor-bode':
      return { label: 'Loop Gain K', unit: '×', min: 0.4, max: 3.6, step: 0.2, defaultValue: 1.4 };
    case 'action-potential':
      return { label: 'Stimulus Pulse', unit: 'mV', min: 5, max: 40, step: 1, defaultValue: 20 };
    case 'orbital-kepler':
      return { label: 'Eccentricity e', unit: 'shape', min: 0, max: 0.72, step: 0.04, defaultValue: 0.48 };
    case 'game-matrix':
      return { label: 'Temptation Bonus T', unit: 'pts', min: 2, max: 10, step: 1, defaultValue: 6 };
    default:
      return { label: 'Step Width h', unit: 'units', min: 0.05, max: 1.8, step: 0.05, defaultValue: 0.75 };
  }
}

function formatTimeSec(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const ConceptAnimationStudio: React.FC<ConceptAnimationStudioProps> = ({
  initialConceptId,
  initialBookId,
  onOpenReaderById,
  onLaunchTopicQuiz,
}) => {
  const initialDeck = useMemo(() => {
    if (initialConceptId) {
      const byId = CURATED_CONCEPT_VIDEOS.find((c) => c.id === initialConceptId);
      if (byId) return toDeckFromCurated(byId);
    }
    if (initialBookId) {
      const byBook = CURATED_CONCEPT_VIDEOS.find((c) => c.bookId === initialBookId);
      if (byBook) return toDeckFromCurated(byBook);
    }
    return toDeckFromCurated(CURATED_CONCEPT_VIDEOS[0]);
  }, [initialConceptId, initialBookId]);

  const [activeDeck, setActiveDeck] = useState<ActiveConceptDeck>(initialDeck);
  const [paramValue, setParamValue] = useState<number>(initialDeck.paramConfig.defaultValue);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<0.75 | 1 | 1.5>(1);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(false);

  // Live AI Tough Concept Verifier
  const [customConceptQuery, setCustomConceptQuery] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState('');
  const [verifiedCustomHistory, setVerifiedCustomHistory] = useState<ActiveConceptDeck[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastSpokenSceneRef = useRef<string>('');
  const animClockRef = useRef<number>(0);

  // Sync when caller switches initialConceptId or initialBookId
  useEffect(() => {
    setActiveDeck(initialDeck);
    setParamValue(initialDeck.paramConfig.defaultValue);
    setElapsedSec(0);
    setIsPlaying(true);
    lastSpokenSceneRef.current = '';
  }, [initialDeck]);

  const sceneTimeline = useMemo(() => {
    let cursor = 0;
    return activeDeck.scenes.map((scene, idx) => {
      const start = cursor;
      const dur = Math.max(4, scene.durationSec || 6);
      cursor += dur;
      return { ...scene, index: idx, start, end: cursor, duration: dur };
    });
  }, [activeDeck.scenes]);

  const totalDurationSec = useMemo(
    () => (sceneTimeline.length > 0 ? sceneTimeline[sceneTimeline.length - 1].end : 30),
    [sceneTimeline]
  );

  const activeSceneInfo = useMemo(() => {
    const clamped = Math.min(Math.max(0, elapsedSec), Math.max(0.01, totalDurationSec - 0.01));
    const found =
      sceneTimeline.find((s) => clamped >= s.start && clamped < s.end) || sceneTimeline[0];
    const progress = found
      ? Math.min(1, Math.max(0, (clamped - found.start) / found.duration))
      : 0;
    return {
      scene: found,
      sceneIndex: found?.index ?? 0,
      sceneProgress: progress,
    };
  }, [elapsedSec, sceneTimeline, totalDurationSec]);

  // Optional Web Speech voiceover synchronized to scene transitions
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (!voiceEnabled || !isPlaying) {
      window.speechSynthesis.cancel();
      return;
    }
    const current = activeSceneInfo.scene;
    if (!current) return;
    const key = `${activeDeck.id}:${current.index}`;
    if (lastSpokenSceneRef.current === key) return;
    lastSpokenSceneRef.current = key;

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(current.narration);
    utter.rate = playbackSpeed === 1.5 ? 1.18 : playbackSpeed === 0.75 ? 0.9 : 1.02;
    utter.pitch = 1.0;
    window.speechSynthesis.speak(utter);
  }, [voiceEnabled, isPlaying, activeDeck.id, activeSceneInfo.scene, playbackSpeed]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // 60fps HTML5 Canvas Animated Explanation Engine
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const renderLoop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      if (isPlaying) {
        animClockRef.current += dt * playbackSpeed;
        setElapsedSec((prev) => {
          const next = prev + dt * playbackSpeed;
          return next >= totalDurationSec ? 0 : next;
        });
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cssW = canvas.clientWidth || 760;
        const cssH = canvas.clientHeight || 420;
        if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
          canvas.width = Math.round(cssW * dpr);
          canvas.height = Math.round(cssH * dpr);
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);
          drawConceptAnimationFrame(ctx, cssW, cssH, {
            deck: activeDeck,
            sceneIdx: activeSceneInfo.sceneIndex,
            sceneProgress: activeSceneInfo.sceneProgress,
            globalTime: reducedMotion ? 1.2 : animClockRef.current,
            paramValue,
          });
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [activeDeck, activeSceneInfo.sceneIndex, activeSceneInfo.sceneProgress, isPlaying, playbackSpeed, totalDurationSec, paramValue]);

  const handleSelectCurated = (concept: CuratedConceptVideo) => {
    const next = toDeckFromCurated(concept);
    setActiveDeck(next);
    setParamValue(next.paramConfig.defaultValue);
    setElapsedSec(0);
    setIsPlaying(true);
    lastSpokenSceneRef.current = '';
  };

  const handleSelectCustom = (deck: ActiveConceptDeck) => {
    setActiveDeck(deck);
    setParamValue(deck.paramConfig.defaultValue);
    setElapsedSec(0);
    setIsPlaying(true);
    lastSpokenSceneRef.current = '';
  };

  const handleJumpScene = (index: number) => {
    const target = sceneTimeline[index];
    if (!target) return;
    lastSpokenSceneRef.current = '';
    setElapsedSec(target.start + 0.05);
  };

  const handleVerifyAndAnimate = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = customConceptQuery.trim();
    if (!q || verifying) return;
    setVerifying(true);
    setVerifyError('');

    const result = await verifyConceptWithAi({
      concept: q,
      rackId: activeDeck.rackId,
      bookId: activeDeck.bookId,
    });
    setVerifying(false);

    if (!result.ok) {
      setVerifyError(result.error);
      return;
    }

    const payload: VerifiedConceptVideoPayload = result.data;
    const paramConfig = defaultParamForVisualMode(payload.visualMode);
    const customDeck: ActiveConceptDeck = {
      id: `ai-concept-${Date.now()}`,
      title: payload.verifiedTitle,
      discipline: payload.discipline,
      difficultyBadge: payload.difficultyBadge,
      verifiedStatus: payload.verifiedStatus,
      whyItIsTough: payload.whyItIsTough,
      commonMisconception: payload.commonMisconception,
      verifiedExplanation: payload.verifiedExplanation,
      governingFormula: payload.governingFormula,
      visualMode: payload.visualMode,
      bookId: payload.bookId,
      bookTitle: payload.bookTitle,
      scenes: payload.scenes,
      paramConfig,
      isAiVerified: true,
      latencyMs: payload.latencyMs,
    };

    setVerifiedCustomHistory((prev) => [customDeck, ...prev.slice(0, 5)]);
    setActiveDeck(customDeck);
    setParamValue(customDeck.paramConfig.defaultValue);
    setElapsedSec(0);
    setIsPlaying(true);
    setCustomConceptQuery('');
    lastSpokenSceneRef.current = '';
  };

  const currentScene = activeSceneInfo.scene;

  return (
    <div className="space-y-6">
      {/* Header & Live Tough Concept Verifier Bar */}
      <div className="rounded-xl border border-[#D4CBB3] bg-[#FAF6EC] p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#822801]">
              Verified Concept Animations &amp; Interactive Video Studio
            </p>
            <h2 className="mt-1 font-['Fraunces'] text-2xl font-bold text-[#143B2E]">
              Tough Concepts Verified Before Visual Playback
            </h2>
            <p className="mt-1 text-sm text-[#4B4F4B]">
              Every tough topic is checked for formal accuracy and common student misconceptions first, then rendered as a multi-scene animated explanation video with live interactive controls.
            </p>
          </div>
          <div className="text-right font-['JetBrains_Mono'] text-xs text-[#6B5A48]">
            <div>{CURATED_CONCEPT_VIDEOS.length} Curated Verified Videos</div>
            <div>+ Live AI Concept Verifier</div>
          </div>
        </div>

        {/* Custom Tough Concept Verifier Input */}
        <form onSubmit={handleVerifyAndAnimate} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[19px] text-[#822801]">
              verified
            </span>
            <input
              type="text"
              value={customConceptQuery}
              onChange={(e) => setCustomConceptQuery(e.target.value)}
              placeholder="Verify & animate any tough concept (e.g. Green's Theorem, Heisenberg Uncertainty, Entropy, P vs NP)…"
              className="w-full rounded-lg border border-[#D4CBB3] bg-white py-2.5 pl-10 pr-3 text-sm text-[#191C1A] placeholder:text-[#8E8673] focus:border-[#143B2E] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={verifying || customConceptQuery.trim().length < 2}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#143B2E] px-5 py-2.5 text-sm font-semibold text-[#FAF6EC] transition hover:bg-[#1c4f3e] disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]">
              {verifying ? 'progress_activity' : 'movie_edit'}
            </span>
            {verifying ? 'Verifying & Generating…' : 'Verify & Animate Concept'}
          </button>
        </form>
        {verifyError && (
          <p className="mt-2 rounded-lg border border-[#A23E18]/30 bg-[#FFF3EE] px-3 py-2 text-xs font-medium text-[#822801]">
            {verifyError}
          </p>
        )}
      </div>

      {/* Verified Concept Library Shelf Selector */}
      <div className="rounded-xl border border-[#D4CBB3] bg-[#F3ECD9]/60 p-3.5">
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#5B4F3E]">
            Verified Tough Concept Catalog ({CURATED_CONCEPT_VIDEOS.length + verifiedCustomHistory.length})
          </span>
          <span className="font-['JetBrains_Mono'] text-[11px] text-[#6B5A48]">
            Select any concept to play its 5-scene animated explanation
          </span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {verifiedCustomHistory.map((custom) => {
            const isSelected = activeDeck.id === custom.id;
            return (
              <button
                key={custom.id}
                type="button"
                onClick={() => handleSelectCustom(custom)}
                className={`shrink-0 rounded-lg border px-3 py-2 text-left transition ${
                  isSelected
                    ? 'border-[#822801] bg-[#822801] text-[#FAF6EC] shadow-sm'
                    : 'border-[#D4CBB3] bg-white text-[#191C1A] hover:border-[#822801]/60'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider opacity-85">
                  <span className="material-symbols-outlined text-[13px]">auto_awesome</span>
                  AI Verified
                </div>
                <div className="mt-0.5 max-w-[190px] truncate text-xs font-semibold">
                  {custom.title}
                </div>
              </button>
            );
          })}
          {CURATED_CONCEPT_VIDEOS.map((c) => {
            const isSelected = activeDeck.id === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handleSelectCurated(c)}
                className={`shrink-0 rounded-lg border px-3 py-2 text-left transition ${
                  isSelected
                    ? 'border-[#143B2E] bg-[#143B2E] text-[#FAF6EC] shadow-sm'
                    : 'border-[#D4CBB3] bg-[#FAF6EC] text-[#191C1A] hover:border-[#143B2E]/60 hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider opacity-80">
                  <span className="material-symbols-outlined text-[13px]">verified</span>
                  Rack {c.rackCode}
                </div>
                <div className="mt-0.5 max-w-[210px] truncate text-xs font-semibold">
                  {c.title}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Two-Zone Animated Video Studio */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 65% — Animated Canvas Video Stage & Transport Controls */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col rounded-xl border border-[#243B32] bg-[#0F241C] shadow-lg overflow-hidden">
          {/* Top Stage Info Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0B1B15] px-4 py-2.5 text-xs text-[#DCE6DF]">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 font-semibold text-[#8AE3B2]">
                <span className="material-symbols-outlined text-[15px]">verified</span>
                {activeDeck.verifiedStatus}
              </span>
              <span className="text-white/30">|</span>
              <span className="text-[#E6C98A] font-medium">{activeDeck.discipline}</span>
            </div>
            <div className="font-['JetBrains_Mono'] text-[11px] text-[#DCE6DF]/80">
              {activeDeck.difficultyBadge}
              {activeDeck.latencyMs ? ` · AI Verified in ${(activeDeck.latencyMs / 1000).toFixed(1)}s` : ''}
            </div>
          </div>

          {/* 60fps HTML5 Canvas Stage */}
          <div className="relative w-full bg-[#10241C]">
            <canvas
              ref={canvasRef}
              className="block h-[360px] w-full sm:h-[420px]"
              aria-label={`Animated visual explanation for ${activeDeck.title}`}
            />

            {/* Top-Left Scene Overlay Title & Equation */}
            {currentScene && (
              <div className="pointer-events-none absolute left-3 top-3 right-3 flex flex-wrap items-start justify-between gap-2">
                <div className="rounded-lg border border-white/15 bg-[#091812]/80 px-3 py-1.5 backdrop-blur-sm">
                  <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#E6C98A]">
                    Scene {currentScene.index + 1} of {sceneTimeline.length}
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-[#FAF6EC]">
                    {currentScene.title}
                  </div>
                </div>
                <div className="rounded-lg border border-[#E6C98A]/35 bg-[#091812]/85 px-3 py-1.5 font-['JetBrains_Mono'] text-[11px] sm:text-xs text-[#E6C98A] backdrop-blur-sm">
                  {currentScene.equation}
                </div>
              </div>
            )}

            {/* Bottom Synchronized Closed-Caption Bar */}
            {currentScene && (
              <div className="pointer-events-none absolute bottom-3 left-3 right-3 rounded-lg border border-white/15 bg-[#07130E]/88 px-4 py-2.5 text-center backdrop-blur-sm">
                <p className="text-xs sm:text-sm leading-relaxed text-[#FAF6EC]">
                  {currentScene.narration}
                </p>
              </div>
            )}
          </div>

          {/* Interactive Timeline Scrubber + Video Playback Controls */}
          <div className="border-t border-white/10 bg-[#0B1B15] px-4 py-3 text-[#FAF6EC]">
            {/* Multi-Scene Progress Scrubber */}
            <div className="mb-3">
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/10 gap-0.5">
                {sceneTimeline.map((sc) => {
                  const segFilled =
                    elapsedSec >= sc.end
                      ? 100
                      : elapsedSec <= sc.start
                        ? 0
                        : ((elapsedSec - sc.start) / sc.duration) * 100;
                  return (
                    <button
                      key={sc.index}
                      type="button"
                      title={`Jump to ${sc.title}`}
                      onClick={() => handleJumpScene(sc.index)}
                      className="relative h-full flex-1 bg-white/15 transition hover:bg-white/25"
                    >
                      <div
                        className="h-full bg-[#E6C98A] transition-[width] duration-75"
                        style={{ width: `${segFilled}%` }}
                      />
                    </button>
                  );
                })}
              </div>
              <div className="mt-1.5 flex items-center justify-between font-['JetBrains_Mono'] text-[11px] text-[#DCE6DF]/75">
                <span>
                  {formatTimeSec(elapsedSec)} / {formatTimeSec(totalDurationSec)}
                </span>
                <span className="truncate pl-3 text-[#8AE3B2]">
                  {currentScene?.keyVisualNote}
                </span>
              </div>
            </div>

            {/* Playback Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6C98A] px-3.5 py-1.5 text-xs font-bold text-[#143B2E] transition hover:bg-[#f0d8a2]"
                >
                  <span className="material-symbols-outlined text-[17px]">
                    {isPlaying ? 'pause' : 'play_arrow'}
                  </span>
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    lastSpokenSceneRef.current = '';
                    setElapsedSec(0);
                    setIsPlaying(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-[#FAF6EC] hover:bg-white/10"
                  title="Restart Video"
                >
                  <span className="material-symbols-outlined text-[16px]">replay</span>
                  Restart
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleJumpScene(Math.max(0, activeSceneInfo.sceneIndex - 1))
                  }
                  disabled={activeSceneInfo.sceneIndex === 0}
                  className="rounded-lg border border-white/15 bg-white/5 p-1.5 text-[#FAF6EC] hover:bg-white/10 disabled:opacity-40"
                  title="Previous Scene"
                >
                  <span className="material-symbols-outlined text-[16px]">skip_previous</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleJumpScene(
                      Math.min(sceneTimeline.length - 1, activeSceneInfo.sceneIndex + 1)
                    )
                  }
                  disabled={activeSceneInfo.sceneIndex >= sceneTimeline.length - 1}
                  className="rounded-lg border border-white/15 bg-white/5 p-1.5 text-[#FAF6EC] hover:bg-white/10 disabled:opacity-40"
                  title="Next Scene"
                >
                  <span className="material-symbols-outlined text-[16px]">skip_next</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center rounded-lg border border-white/15 bg-white/5 p-0.5 text-[11px] font-['JetBrains_Mono']">
                  {([0.75, 1, 1.5] as const).map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setPlaybackSpeed(spd)}
                      className={`rounded px-2 py-1 transition ${
                        playbackSpeed === spd
                          ? 'bg-[#E6C98A] font-bold text-[#143B2E]'
                          : 'text-[#DCE6DF] hover:text-white'
                      }`}
                    >
                      {spd}×
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    lastSpokenSceneRef.current = '';
                    setVoiceEnabled((v) => !v);
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                    voiceEnabled
                      ? 'border-[#8AE3B2]/60 bg-[#143B2E] text-[#8AE3B2]'
                      : 'border-white/15 bg-white/5 text-[#DCE6DF] hover:bg-white/10'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {voiceEnabled ? 'volume_up' : 'volume_off'}
                  </span>
                  {voiceEnabled ? 'Voice On' : 'Voice Off'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right 35% — Verification Brief, Live Parameter Slider, & Scene Chapters */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-4">
          {/* Formal Verification Breakdown Card */}
          <div className="rounded-xl border border-[#D4CBB3] bg-[#FAF6EC] p-4 shadow-sm space-y-3">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#143B2E]">
                  <span className="material-symbols-outlined text-[15px]">fact_check</span>
                  Pre-Animation Verification
                </span>
                <span className="font-['JetBrains_Mono'] text-[11px] text-[#822801]">
                  {activeDeck.bookTitle}
                </span>
              </div>
              <h3 className="mt-1 font-['Fraunces'] text-lg font-bold text-[#191C1A]">
                {activeDeck.title}
              </h3>
            </div>

            <div className="rounded-lg border border-[#D4CBB3]/80 bg-white p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#822801]">
                Common Misconception (Corrected)
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#5B4F3E]">
                {activeDeck.commonMisconception}
              </p>
            </div>

            <div className="rounded-lg border border-[#143B2E]/20 bg-[#EEF5F1] p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#143B2E]">
                Verified Explanation
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#191C1A]">
                {activeDeck.verifiedExplanation}
              </p>
              <div className="mt-2 rounded bg-[#143B2E] px-2.5 py-1.5 font-['JetBrains_Mono'] text-[11px] text-[#E6C98A] overflow-x-auto">
                {activeDeck.governingFormula}
              </div>
            </div>

            {/* Interactive Parameter Control */}
            <div className="rounded-lg border border-[#D4CBB3] bg-[#F3ECD9]/55 p-3">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="concept-param-slider" className="font-semibold text-[#143B2E]">
                  {activeDeck.paramConfig.label}
                </label>
                <span className="font-['JetBrains_Mono'] font-bold text-[#822801]">
                  {paramValue} {activeDeck.paramConfig.unit}
                </span>
              </div>
              <input
                id="concept-param-slider"
                type="range"
                min={activeDeck.paramConfig.min}
                max={activeDeck.paramConfig.max}
                step={activeDeck.paramConfig.step}
                value={paramValue}
                onChange={(e) => setParamValue(Number(e.target.value))}
                className="mt-2 w-full accent-[#143B2E]"
              />
              <div className="mt-1 flex justify-between font-['JetBrains_Mono'] text-[10px] text-[#6B5A48]">
                <span>
                  {activeDeck.paramConfig.min} {activeDeck.paramConfig.unit}
                </span>
                <button
                  type="button"
                  onClick={() => setParamValue(activeDeck.paramConfig.defaultValue)}
                  className="underline hover:text-[#143B2E]"
                >
                  Reset ({activeDeck.paramConfig.defaultValue})
                </button>
                <span>
                  {activeDeck.paramConfig.max} {activeDeck.paramConfig.unit}
                </span>
              </div>
            </div>
          </div>

          {/* 5-Scene Chapters & Study Navigation */}
          <div className="rounded-xl border border-[#D4CBB3] bg-[#FAF6EC] p-4 shadow-sm">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#5B4F3E]">
              Animated Video Chapters
            </div>
            <div className="space-y-1.5">
              {sceneTimeline.map((sc) => {
                const isCurrent = sc.index === activeSceneInfo.sceneIndex;
                return (
                  <button
                    key={sc.index}
                    type="button"
                    onClick={() => handleJumpScene(sc.index)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                      isCurrent
                        ? 'border-[#143B2E] bg-[#143B2E] text-[#FAF6EC]'
                        : 'border-[#D4CBB3]/70 bg-white text-[#191C1A] hover:border-[#143B2E]/50'
                    }`}
                  >
                    <span className="truncate font-medium">{sc.title}</span>
                    <span
                      className={`shrink-0 font-['JetBrains_Mono'] text-[10px] ${
                        isCurrent ? 'text-[#E6C98A]' : 'text-[#6B5A48]'
                      }`}
                    >
                      {formatTimeSec(sc.start)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-col gap-2 border-t border-[#D4CBB3] pt-3">
              {onOpenReaderById && (
                <button
                  type="button"
                  onClick={() => onOpenReaderById(activeDeck.bookId)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#143B2E] bg-white px-3 py-2 text-xs font-semibold text-[#143B2E] transition hover:bg-[#EEF5F1]"
                >
                  <span className="material-symbols-outlined text-[16px]">menu_book</span>
                  Open “{activeDeck.bookTitle}” in Reader
                </button>
              )}
              {onLaunchTopicQuiz && (
                <button
                  type="button"
                  onClick={() =>
                    onLaunchTopicQuiz({
                      bookId: activeDeck.bookId,
                      rackId: activeDeck.rackId,
                      topic: activeDeck.title,
                    })
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#822801] px-3 py-2 text-xs font-semibold text-[#FAF6EC] transition hover:bg-[#993206]"
                >
                  <span className="material-symbols-outlined text-[16px]">quiz</span>
                  Take Zero-Repeat Quiz on This Volume
                </button>
              )}
              {activeDeck.externalReference && (
                <a
                  href={activeDeck.externalReference.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#D4CBB3] bg-[#F3ECD9]/60 px-3 py-1.5 text-[11px] font-medium text-[#4B4F4B] hover:text-[#143B2E]"
                >
                  <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                  {activeDeck.externalReference.label}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// 60FPS HTML5 CANVAS VISUAL EXPLAINER RENDERERS (10 SPECIALIZED ENGINES)
// =============================================================================

interface RenderState {
  deck: ActiveConceptDeck;
  sceneIdx: number;
  sceneProgress: number;
  globalTime: number;
  paramValue: number;
}

function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#10241C';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(230, 201, 138, 0.06)';
  ctx.lineWidth = 1;
  const step = 36;
  for (let x = step; x < w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = step; y < h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
}

function drawConceptAnimationFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: RenderState
) {
  drawGrid(ctx, w, h);

  const { deck } = state;
  if (deck.id === 'eigen-transform') {
    drawEigenMatrixScene(ctx, w, h, state);
    return;
  }
  if (deck.id === 'reynolds-boundary') {
    drawReynoldsFlowScene(ctx, w, h, state);
    return;
  }
  if (deck.id === 'nyquist-metastability') {
    drawNyquistAliasScene(ctx, w, h, state);
    return;
  }
  if (deck.id === 'bayes-paradox') {
    drawBayesMatrixScene(ctx, w, h, state);
    return;
  }

  switch (deck.visualMode) {
    case 'calculus-tangent':
      drawCalculusTangentScene(ctx, w, h, state);
      break;
    case 'fourier-waves':
      drawFourierEpicyclesScene(ctx, w, h, state);
      break;
    case 'graph-path':
      drawDijkstraGraphScene(ctx, w, h, state);
      break;
    case 'quantum-slit':
      drawQuantumDoubleSlitScene(ctx, w, h, state);
      break;
    case 'orbital-kepler':
      if (deck.id === 'hawking-horizon') {
        drawHawkingHorizonScene(ctx, w, h, state);
      } else {
        drawKeplerOrbitScene(ctx, w, h, state);
      }
      break;
    case 'carnot-cycle':
      drawCarnotPVScene(ctx, w, h, state);
      break;
    case 'phasor-bode':
      drawBodePhasorScene(ctx, w, h, state);
      break;
    case 'action-potential':
      drawActionPotentialScene(ctx, w, h, state);
      break;
    case 'mohr-stress':
      drawMohrCircleScene(ctx, w, h, state);
      break;
    case 'game-matrix':
      drawNashMatrixScene(ctx, w, h, state);
      break;
    default:
      drawCalculusTangentScene(ctx, w, h, state);
  }
}

function drawCalculusTangentScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  { sceneIdx, globalTime, paramValue }: RenderState
) {
  const ox = w * 0.12;
  const oy = h * 0.66;
  const scaleX = (w * 0.76) / 6;
  const scaleY = h * 0.24;

  const f = (x: number) => 0.35 * Math.sin(x * 1.15) + 0.12 * (x - 2.4) * (x - 2.4) * 0.45 + 0.25;
  const df = (x: number) => 0.35 * 1.15 * Math.cos(x * 1.15) + 0.12 * 0.9 * (x - 2.4);

  // Axes
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  ctx.lineTo(w * 0.9, oy);
  ctx.moveTo(ox, h * 0.18);
  ctx.lineTo(ox, h * 0.76);
  ctx.stroke();

  // Main curve
  ctx.strokeStyle = '#E6C98A';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let px = 0; px <= 5.8; px += 0.05) {
    const sx = ox + px * scaleX;
    const sy = oy - f(px) * scaleY;
    if (px === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.stroke();

  // Base x moves smoothly in scene 4, fixed otherwise
  const x1 = sceneIdx === 4 ? 2.6 + 1.4 * Math.sin(globalTime * 0.85) : 2.3;
  const effectiveH =
    sceneIdx === 1
      ? Math.max(0.06, paramValue * (0.55 + 0.45 * Math.cos(globalTime * 1.1)))
      : sceneIdx >= 2
        ? 0.04
        : paramValue;
  const x2 = x1 + effectiveH;

  const y1 = f(x1);
  const y2 = f(x2);
  const sx1 = ox + x1 * scaleX;
  const sy1 = oy - y1 * scaleY;
  const sx2 = ox + x2 * scaleX;
  const sy2 = oy - y2 * scaleY;

  const secSlope = (y2 - y1) / Math.max(0.001, x2 - x1);
  const tanSlope = df(x1);

  // Tangent / Secant line
  ctx.strokeStyle = effectiveH <= 0.12 ? '#FF7D6B' : '#7DE2AC';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(ox + (x1 - 1.5) * scaleX, oy - (y1 - 1.5 * secSlope) * scaleY);
  ctx.lineTo(ox + (x1 + 1.8) * scaleX, oy - (y1 + 1.8 * secSlope) * scaleY);
  ctx.stroke();

  // Rise & run triangle when secant visible
  if (effectiveH > 0.12) {
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(125,226,172,0.55)';
    ctx.beginPath();
    ctx.moveTo(sx1, sy1);
    ctx.lineTo(sx2, sy1);
    ctx.lineTo(sx2, sy2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#7DE2AC';
    ctx.beginPath();
    ctx.arc(sx2, sy2, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Anchor point P1
  ctx.fillStyle = '#FAF6EC';
  ctx.beginPath();
  ctx.arc(sx1, sy1, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#822801';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Telemetry readout
  ctx.fillStyle = '#DCE6DF';
  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillText(`h = ${effectiveH.toFixed(2)}`, w * 0.72, h * 0.24);
  ctx.fillText(`secant Δy/h = ${secSlope.toFixed(2)}`, w * 0.72, h * 0.30);
  ctx.fillStyle = '#FF7D6B';
  ctx.fillText(`exact f′(x) = ${tanSlope.toFixed(2)}`, w * 0.72, h * 0.36);

  // Scene 3: Chain rule nested bars
  if (sceneIdx === 3) {
    const dx = 0.35 + 0.15 * Math.sin(globalTime * 2);
    const du = dx * 1.4;
    const dy = du * 1.8;
    const barY = h * 0.78;
    ctx.fillStyle = 'rgba(230,201,138,0.22)';
    ctx.fillRect(w * 0.14, barY - 12, dx * 180, 14);
    ctx.fillStyle = 'rgba(125,226,172,0.35)';
    ctx.fillRect(w * 0.42, barY - 12, du * 160, 14);
    ctx.fillStyle = 'rgba(255,125,107,0.45)';
    ctx.fillRect(w * 0.70, barY - 12, dy * 130, 14);
    ctx.fillStyle = '#FAF6EC';
    ctx.fillText('dx', w * 0.14, barY - 18);
    ctx.fillText('du = g′(x)dx', w * 0.42, barY - 18);
    ctx.fillText('dy = f′(u)du', w * 0.70, barY - 18);
  }
}

function drawEigenMatrixScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  { globalTime, paramValue }: RenderState
) {
  const cx = w * 0.5;
  const cy = h * 0.54;
  const scale = Math.min(w, h) * 0.26;
  const blend = 0.5 + 0.5 * Math.sin(globalTime * 1.15);
  const k = paramValue * blend;

  // Matrix [[1.25, k], [0, 0.85]] interpolated from identity
  const a11 = 1 + 0.35 * blend;
  const a12 = k;
  const a21 = 0;
  const a22 = 1 - 0.18 * blend;

  // Transformed grid lines
  ctx.strokeStyle = 'rgba(125, 226, 172, 0.2)';
  ctx.lineWidth = 1;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + (a11 * i + a12 * -3) * scale * 0.45, cy - (a21 * i + a22 * -3) * scale * 0.45);
    ctx.lineTo(cx + (a11 * i + a12 * 3) * scale * 0.45, cy - (a21 * i + a22 * 3) * scale * 0.45);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + (a11 * -3 + a12 * i) * scale * 0.45, cy - (a21 * -3 + a22 * i) * scale * 0.45);
    ctx.lineTo(cx + (a11 * 3 + a12 * i) * scale * 0.45, cy - (a21 * 3 + a22 * i) * scale * 0.45);
    ctx.stroke();
  }

  // Generic vector knocked off span (0.3, 1.0)
  const gx = 0.3;
  const gy = 1.0;
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = 'rgba(230, 201, 138, 0.45)';
  ctx.beginPath();
  ctx.moveTo(cx - gx * scale * 1.4, cy + gy * scale * 1.4);
  ctx.lineTo(cx + gx * scale * 1.4, cy - gy * scale * 1.4);
  ctx.stroke();
  ctx.setLineDash([]);

  const tx = (a11 * gx + a12 * gy) * scale;
  const ty = (a21 * gx + a22 * gy) * scale;
  drawArrow(ctx, cx, cy, cx + tx, cy - ty, '#E6C98A', 3);

  // Eigenvector along x-axis (1, 0) stays locked on span!
  const evx = a11 * 1.0 * scale;
  ctx.strokeStyle = 'rgba(125,226,172,0.5)';
  ctx.beginPath();
  ctx.moveTo(cx - scale * 1.8, cy);
  ctx.lineTo(cx + scale * 1.8, cy);
  ctx.stroke();
  drawArrow(ctx, cx, cy, cx + evx, cy, '#7DE2AC', 3.5);

  ctx.fillStyle = '#7DE2AC';
  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillText(`Eigenvector v₁ = (1,0) stays ON span (λ₁=${a11.toFixed(2)})`, w * 0.08, h * 0.25);
  ctx.fillStyle = '#E6C98A';
  ctx.fillText(`Generic vector twists off dashed span (shear k=${paramValue.toFixed(1)})`, w * 0.08, h * 0.31);
}

function drawFourierEpicyclesScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  { globalTime, paramValue }: RenderState
) {
  const N = Math.max(1, Math.round(paramValue));
  const cx = w * 0.27;
  const cy = h * 0.54;
  const baseRadius = Math.min(w, h) * 0.19;
  const omega = 1.4;

  let x = cx;
  let y = cy;
  for (let k = 0; k < N; k++) {
    const n = 2 * k + 1;
    const radius = baseRadius * (4 / (n * Math.PI));
    const prevX = x;
    const prevY = y;
    const angle = n * omega * globalTime;
    x += radius * Math.cos(angle);
    y -= radius * Math.sin(angle);

    ctx.strokeStyle = 'rgba(230, 201, 138, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(prevX, prevY, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#E6C98A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(prevX, prevY);
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  // Projection bridge to wave plot
  const waveStartX = w * 0.52;
  const waveW = w * 0.42;

  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(138, 227, 178, 0.55)';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(waveStartX, y);
  ctx.stroke();
  ctx.setLineDash([]);

  // Target square wave outline
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let px = 0; px <= waveW; px += 2) {
    const t = globalTime - (px / waveW) * 4.5;
    const sq = Math.sin(omega * t) >= 0 ? -baseRadius : baseRadius;
    if (px === 0) ctx.moveTo(waveStartX + px, cy + sq);
    else ctx.lineTo(waveStartX + px, cy + sq);
  }
  ctx.stroke();

  // Synthesized curve
  ctx.strokeStyle = '#7DE2AC';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let px = 0; px <= waveW; px += 2) {
    const t = globalTime - (px / waveW) * 4.5;
    let sum = 0;
    for (let k = 0; k < N; k++) {
      const n = 2 * k + 1;
      sum += (4 / (n * Math.PI)) * Math.sin(n * omega * t);
    }
    const wy = cy - sum * baseRadius;
    if (px === 0) ctx.moveTo(waveStartX + px, wy);
    else ctx.lineTo(waveStartX + px, wy);
  }
  ctx.stroke();

  ctx.fillStyle = '#FAF6EC';
  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillText(`Active Odd Harmonics: N = ${N}`, w * 0.52, h * 0.24);
}

function drawNyquistAliasScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  { globalTime, paramValue }: RenderState
) {
  const ox = w * 0.08;
  const waveW = w * 0.84;
  const cy = h * 0.55;
  const amp = h * 0.2;
  const fSig = 10; // Hz
  const fs = paramValue; // sample rate Hz
  const tWindow = 0.6; // seconds shown

  // True 10 Hz wave
  ctx.strokeStyle = '#E6C98A';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let i = 0; i <= 260; i++) {
    const t = (i / 260) * tWindow + globalTime * 0.06;
    const px = ox + (i / 260) * waveW;
    const py = cy - Math.sin(2 * Math.PI * fSig * t) * amp;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Alias ghost frequency if fs <= 2*fSig
  const k = Math.round(fSig / fs);
  const fAlias = Math.abs(fSig - k * fs);
  const aliased = fs <= 2 * fSig;
  if (aliased) {
    const signFactor = fSig - k * fs < 0 ? -1 : 1;
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = '#FF7D6B';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 260; i++) {
      const t = (i / 260) * tWindow + globalTime * 0.06;
      const px = ox + (i / 260) * waveW;
      const py = cy - signFactor * Math.sin(2 * Math.PI * fAlias * t) * amp;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Discrete sample points
  const dt = 1 / fs;
  const tOffset = globalTime * 0.06;
  for (let s = 0; s * dt <= tWindow; s++) {
    const tSample = s * dt;
    const px = ox + (tSample / tWindow) * waveW;
    const py = cy - Math.sin(2 * Math.PI * fSig * (tSample + tOffset)) * amp;
    ctx.fillStyle = '#7DE2AC';
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillStyle = '#E6C98A';
  ctx.fillText(`True Signal f_sig = 10 Hz   |   Sample Rate f_s = ${fs} Hz`, ox, h * 0.23);
  ctx.fillStyle = aliased ? '#FF7D6B' : '#7DE2AC';
  ctx.fillText(
    aliased
      ? `ALIASING ACTIVE (f_s ≤ 20 Hz): Ghost wave appears at ${fAlias.toFixed(1)} Hz`
      : `NYQUIST SAFE (f_s > 20 Hz): Unique faithful reconstruction`,
    ox,
    h * 0.29
  );
}

function drawDijkstraGraphScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  { sceneIdx, paramValue }: RenderState
) {
  const nodes = [
    { id: 'S', x: w * 0.18, y: h * 0.54, label: 'S (0)' },
    { id: 'A', x: w * 0.48, y: h * 0.34, label: 'A (3)' },
    { id: 'B', x: w * 0.48, y: h * 0.72, label: 'B (5)' },
    { id: 'T', x: w * 0.79, y: h * 0.54, label: '' },
  ];

  const negativeShortcut = paramValue;
  const trueCostViaB = 5 + negativeShortcut;
  const costViaA = 3 + 2; // 5
  const dijkstraPicksA = negativeShortcut < 0; // Dijkstra locks A then T before B finishes if greedy or locks A=3 < B=5; edge B->A undercuts A!

  const edges: Array<{ from: number; to: number; w: number; highlight?: string }> = [
    { from: 0, to: 1, w: 3, highlight: '#7DE2AC' },
    { from: 0, to: 2, w: 5, highlight: '#E6C98A' },
    { from: 1, to: 3, w: 2, highlight: '#7DE2AC' },
    {
      from: 2,
      to: 1,
      w: negativeShortcut,
      highlight: negativeShortcut < 0 ? '#FF7D6B' : '#8FA398',
    },
  ];

  edges.forEach((e) => {
    const n1 = nodes[e.from];
    const n2 = nodes[e.to];
    drawArrow(ctx, n1.x, n1.y, n2.x, n2.y, e.highlight || '#DCE6DF', 2.6, 26);
    const mx = (n1.x + n2.x) / 2;
    const my = (n1.y + n2.y) / 2;
    ctx.fillStyle = '#091812';
    ctx.fillRect(mx - 18, my - 11, 36, 20);
    ctx.fillStyle = e.w < 0 ? '#FF7D6B' : '#FAF6EC';
    ctx.font = 'bold 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${e.w}`, mx, my + 3);
  });
  ctx.textAlign = 'left';

  const bestA = Math.min(3, trueCostViaB);
  nodes[1].label = sceneIdx >= 3 && negativeShortcut < 0 ? `A (${bestA} vs locked 3!)` : 'A (3)';
  nodes[3].label = `T (${Math.min(costViaA, bestA + 2)})`;

  nodes.forEach((nd, idx) => {
    ctx.fillStyle = idx === 1 && dijkstraPicksA && sceneIdx >= 3 ? '#822801' : '#143B2E';
    ctx.beginPath();
    ctx.arc(nd.x, nd.y, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#E6C98A';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.fillStyle = '#FAF6EC';
    ctx.font = 'bold 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(nd.id, nd.x, nd.y + 4);
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillStyle = '#DCE6DF';
    ctx.fillText(nd.label, nd.x, nd.y + 40);
  });
  ctx.textAlign = 'left';

  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillStyle = negativeShortcut < 0 ? '#FF7D6B' : '#7DE2AC';
  ctx.fillText(
    negativeShortcut < 0
      ? `Backdoor Path S→B→A costs 5 + (${negativeShortcut}) = ${trueCostViaB} < 3! Greedy lock fails.`
      : `All edges ≥ 0: Greedy minimum lock guarantees shortest path S→A→T = 5.`,
    w * 0.08,
    h * 0.23
  );
}

function drawQuantumDoubleSlitScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  { sceneIdx, globalTime, paramValue }: RenderState
) {
  const wallX = w * 0.3;
  const screenX = w * 0.72;
  const cy = h * 0.53;
  const slitHalfGap = Math.max(16, (paramValue / 120) * 58);
  const slit1Y = cy - slitHalfGap;
  const slit2Y = cy + slitHalfGap;
  const whichWayObserved = sceneIdx === 3;

  // Barrier with two slits
  ctx.strokeStyle = '#E6C98A';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(wallX, h * 0.18);
  ctx.lineTo(wallX, slit1Y - 7);
  ctx.moveTo(wallX, slit1Y + 7);
  ctx.lineTo(wallX, slit2Y - 7);
  ctx.moveTo(wallX, slit2Y + 7);
  ctx.lineTo(wallX, h * 0.84);
  ctx.stroke();

  // Concentric phase wavelets from slits
  if (!whichWayObserved) {
    const waveSpeed = 48;
    for (let r = (globalTime * waveSpeed) % 28; r < screenX - wallX; r += 28) {
      ctx.strokeStyle = `rgba(125, 226, 172, ${Math.max(0.05, 0.38 - r / 520)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(wallX, slit1Y, r, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(230, 201, 138, ${Math.max(0.05, 0.38 - r / 520)})`;
      ctx.beginPath();
      ctx.arc(wallX, slit2Y, r, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
    }
  } else {
    // Observation eye / detector beam at slit 1
    ctx.fillStyle = '#FF7D6B';
    ctx.beginPath();
    ctx.arc(wallX + 18, slit1Y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText('Detector ON → Coherence Collapsed', wallX + 30, slit1Y + 4);
  }

  // Detector screen + probability profile
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(screenX, h * 0.18);
  ctx.lineTo(screenX, h * 0.84);
  ctx.stroke();

  ctx.strokeStyle = whichWayObserved ? '#FF7D6B' : '#7DE2AC';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  const freq = (paramValue / 65) * 0.12;
  for (let py = h * 0.2; py <= h * 0.82; py += 2) {
    const dy = py - cy;
    const envelope = Math.exp(-(dy * dy) / 6800);
    const intensity = whichWayObserved
      ? 0.55 * (Math.exp(-((dy - slitHalfGap * 0.7) ** 2) / 1400) + Math.exp(-((dy + slitHalfGap * 0.7) ** 2) / 1400))
      : envelope * Math.pow(Math.cos(dy * freq), 2);
    const px = screenX + intensity * (w * 0.18);
    if (py === h * 0.2) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

function drawHawkingHorizonScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  { globalTime, paramValue }: RenderState
) {
  const cx = w * 0.48;
  const cy = h * 0.54;
  const rs = 28 + paramValue * 3.8;

  // Gravitational accretion halo (hotter for smaller black holes!)
  const heatRatio = Math.max(0, Math.min(1, (21 - paramValue) / 20));
  const grad = ctx.createRadialGradient(cx, cy, rs * 0.85, cx, cy, rs * 2.1);
  grad.addColorStop(0, '#000000');
  grad.addColorStop(0.55, `rgba(230, ${Math.round(130 + 100 * heatRatio)}, 100, ${0.45 + 0.35 * heatRatio})`);
  grad.addColorStop(1, 'rgba(16, 36, 28, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, rs * 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Event horizon black sphere
  ctx.fillStyle = '#050B08';
  ctx.beginPath();
  ctx.arc(cx, cy, rs, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#E6C98A';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Virtual pair splitting across horizon
  for (let i = 0; i < 4; i++) {
    const phase = (globalTime * 0.65 + i * 0.25) % 1;
    const baseAngle = i * 1.45 + 0.4;
    const originX = cx + (rs + 10) * Math.cos(baseAngle);
    const originY = cy + (rs + 10) * Math.sin(baseAngle);

    // Negative energy partner spirals in
    const inR = rs + 10 - phase * (rs * 0.72);
    ctx.fillStyle = '#FF7D6B';
    ctx.beginPath();
    ctx.arc(
      cx + inR * Math.cos(baseAngle + phase * 0.7),
      cy + inR * Math.sin(baseAngle + phase * 0.7),
      4.5,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Positive Hawking photon escapes outward
    const outR = rs + 10 + phase * 115;
    ctx.fillStyle = '#7DE2AC';
    ctx.beginPath();
    ctx.arc(
      cx + outR * Math.cos(baseAngle - phase * 0.2),
      cy + outR * Math.sin(baseAngle - phase * 0.2),
      4.5,
      0,
      Math.PI * 2
    );
    ctx.fill();

    if (i === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(originX, originY, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillStyle = '#E6C98A';
  ctx.fillText(`M = ${paramValue} M☉   |   Relative T_H ∝ ${(1 / paramValue).toFixed(3)}`, w * 0.08, h * 0.24);
}

function drawKeplerOrbitScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  { globalTime, paramValue }: RenderState
) {
  const cx = w * 0.5;
  const cy = h * 0.54;
  const a = Math.min(w, h) * 0.34;
  const e = paramValue;
  const b = a * Math.sqrt(Math.max(0.05, 1 - e * e));
  const cFocus = a * e;
  const starX = cx + cFocus;
  const starY = cy;

  // Elliptical path
  ctx.strokeStyle = 'rgba(230, 201, 138, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, a, b, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Equal area wedge samples at perihelion vs aphelion
  const sweepPeri = 0.55;
  ctx.fillStyle = 'rgba(230, 201, 138, 0.22)';
  ctx.beginPath();
  ctx.moveTo(starX, starY);
  for (let th = -sweepPeri; th <= sweepPeri; th += 0.05) {
    const r = (a * (1 - e * e)) / (1 + e * Math.cos(th));
    ctx.lineTo(starX + r * Math.cos(th), starY - r * Math.sin(th));
  }
  ctx.closePath();
  ctx.fill();

  const sweepAph = sweepPeri * Math.pow((1 - e) / Math.max(0.15, 1 + e), 1.65);
  ctx.fillStyle = 'rgba(125, 226, 172, 0.22)';
  ctx.beginPath();
  ctx.moveTo(starX, starY);
  for (let th = Math.PI - sweepAph; th <= Math.PI + sweepAph; th += 0.03) {
    const r = (a * (1 - e * e)) / (1 + e * Math.cos(th));
    ctx.lineTo(starX + r * Math.cos(th), starY - r * Math.sin(th));
  }
  ctx.closePath();
  ctx.fill();

  // Host star
  ctx.fillStyle = '#F5B841';
  ctx.beginPath();
  ctx.arc(starX, starY, 13, 0, Math.PI * 2);
  ctx.fill();

  // Orbiting planet obeying Kepler angular speed ~ 1/r^2
  const M = (globalTime * 0.9) % (Math.PI * 2);
  let E = M;
  for (let iter = 0; iter < 4; iter++) {
    E = M + e * Math.sin(E);
  }
  const px = cx + a * Math.cos(E);
  const py = cy - b * Math.sin(E);

  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.beginPath();
  ctx.moveTo(starX, starY);
  ctx.lineTo(px, py);
  ctx.stroke();

  ctx.fillStyle = '#7DE2AC';
  ctx.beginPath();
  ctx.arc(px, py, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#DCE6DF';
  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillText(`e = ${e.toFixed(2)}  |  Equal Time Δt Sweeps Identical Shaded Areas`, w * 0.08, h * 0.24);
}

function drawCarnotPVScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  { globalTime, paramValue }: RenderState
) {
  const ox = w * 0.14;
  const oy = h * 0.78;
  const gw = w * 0.62;
  const gh = h * 0.48;
  const TH = paramValue;
  const TC = 300;
  const eta = (1 - TC / TH) * 100;

  // Axes
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  ctx.lineTo(ox + gw, oy);
  ctx.moveTo(ox, oy - gh);
  ctx.lineTo(ox, oy);
  ctx.stroke();

  // Idealized 4 corners inside normalized V & P space scaled by TH/TC
  const scaleFactor = TH / 750;
  const p1 = { x: ox + gw * 0.2, y: oy - gh * Math.min(0.92, 0.75 * scaleFactor) };
  const p2 = { x: ox + gw * 0.56, y: oy - gh * Math.min(0.62, 0.45 * scaleFactor) };
  const p3 = { x: ox + gw * 0.84, y: oy - gh * 0.18 };
  const p4 = { x: ox + gw * 0.36, y: oy - gh * 0.32 };

  // Shaded enclosed work area
  ctx.fillStyle = 'rgba(125, 226, 172, 0.18)';
  ctx.beginPath();
  ctx.moveTo(p1.x, p1.y);
  ctx.quadraticCurveTo((p1.x + p2.x) * 0.48, (p1.y + p2.y) * 0.54, p2.x, p2.y);
  ctx.quadraticCurveTo((p2.x + p3.x) * 0.48, (p2.y + p3.y) * 0.56, p3.x, p3.y);
  ctx.quadraticCurveTo((p3.x + p4.x) * 0.52, (p3.y + p4.y) * 0.54, p4.x, p4.y);
  ctx.quadraticCurveTo((p4.x + p1.x) * 0.52, (p4.y + p1.y) * 0.56, p1.x, p1.y);
  ctx.fill();

  // Top hot isotherm
  ctx.strokeStyle = '#FF7D6B';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(p1.x, p1.y);
  ctx.quadraticCurveTo((p1.x + p2.x) * 0.48, (p1.y + p2.y) * 0.54, p2.x, p2.y);
  ctx.stroke();

  // Adiabatic expansion
  ctx.strokeStyle = '#E6C98A';
  ctx.beginPath();
  ctx.moveTo(p2.x, p2.y);
  ctx.quadraticCurveTo((p2.x + p3.x) * 0.48, (p2.y + p3.y) * 0.56, p3.x, p3.y);
  ctx.stroke();

  // Cold rejection
  ctx.strokeStyle = '#7DC4FF';
  ctx.beginPath();
  ctx.moveTo(p3.x, p3.y);
  ctx.quadraticCurveTo((p3.x + p4.x) * 0.52, (p3.y + p4.y) * 0.54, p4.x, p4.y);
  ctx.stroke();

  // Adiabatic compression
  ctx.strokeStyle = '#7DE2AC';
  ctx.beginPath();
  ctx.moveTo(p4.x, p4.y);
  ctx.quadraticCurveTo((p4.x + p1.x) * 0.52, (p4.y + p1.y) * 0.56, p1.x, p1.y);
  ctx.stroke();

  // Moving tracer dot around loop
  const cycleT = (globalTime * 0.35) % 1;
  const pts = [p1, p2, p3, p4];
  const seg = Math.floor(cycleT * 4);
  const f = cycleT * 4 - seg;
  const aPt = pts[seg];
  const bPt = pts[(seg + 1) % 4];
  const mx = aPt.x + (bPt.x - aPt.x) * f;
  const my = aPt.y + (bPt.y - aPt.y) * f;

  ctx.fillStyle = '#FAF6EC';
  ctx.beginPath();
  ctx.arc(mx, my, 6.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FAF6EC';
  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillText(`T_H = ${TH} K`, w * 0.78, h * 0.32);
  ctx.fillText(`T_C = ${TC} K`, w * 0.78, h * 0.38);
  ctx.fillStyle = '#7DE2AC';
  ctx.fillText(`η = ${eta.toFixed(1)}%`, w * 0.78, h * 0.46);
  ctx.fillStyle = '#DCE6DF';
  ctx.fillText('P', ox - 20, oy - gh + 10);
  ctx.fillText('Volume V', ox + gw - 54, oy + 18);
}

function drawReynoldsFlowScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  { globalTime, paramValue }: RenderState
) {
  const cylX = w * 0.32;
  const cy = h * 0.54;
  const r = 42;
  const turbulentCrisis = paramValue >= 240;

  // Flow streamlines around cylinder
  for (let i = -4; i <= 4; i++) {
    const baseOffset = i * 26;
    ctx.strokeStyle =
      Math.abs(i) <= 1 && !turbulentCrisis
        ? 'rgba(255, 125, 107, 0.75)'
        : 'rgba(125, 226, 172, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let px = w * 0.06; px <= w * 0.92; px += 6) {
      const dx = px - cylX;
      let py = cy + baseOffset;
      if (Math.abs(dx) < r * 2.2 && Math.abs(baseOffset) < r * 1.4) {
        const push = Math.exp(-(dx * dx) / (r * r * 1.8)) * (r * 0.85) * Math.sign(baseOffset || 1);
        py += push;
      }
      if (dx > 0) {
        const wakeSpread = turbulentCrisis ? 7 : 19;
        if (Math.abs(baseOffset) < r * 1.3) {
          py += Math.sin(px * 0.07 - globalTime * 6 + i) * wakeSpread * Math.min(1, dx / 90);
        }
      }
      if (px === w * 0.06) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  ctx.fillStyle = '#143B2E';
  ctx.beginPath();
  ctx.arc(cylX, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#E6C98A';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillStyle = turbulentCrisis ? '#7DE2AC' : '#FF7D6B';
  ctx.fillText(
    turbulentCrisis
      ? `Re = ${paramValue}k (Turbulent Boundary Layer): Delayed separation shrinks wake drag!`
      : `Re = ${paramValue}k (Laminar Separation): Early detachment leaves wide low-pressure wake.`,
    w * 0.08,
    h * 0.24
  );
}

function drawBodePhasorScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  { globalTime, paramValue }: RenderState
) {
  const K = paramValue;
  const unstable = K >= 2.6;
  const pmDeg = Math.round(78 - K * 28);

  // Left: Rotating Phasor Circle
  const cx = w * 0.25;
  const cy = h * 0.55;
  const rad = 74;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.stroke();

  const thetaIn = globalTime * 2.1;
  const lagRad = (Math.min(195, 70 + K * 42) * Math.PI) / 180;
  drawArrow(ctx, cx, cy, cx + rad * Math.cos(thetaIn), cy - rad * Math.sin(thetaIn), '#E6C98A', 2.8);
  drawArrow(
    ctx,
    cx,
    cy,
    cx + rad * 0.85 * Math.cos(thetaIn - lagRad),
    cy - rad * 0.85 * Math.sin(thetaIn - lagRad),
    unstable ? '#FF7D6B' : '#7DE2AC',
    2.8
  );

  // Right: Closed-loop step response
  const sx = w * 0.5;
  const sw = w * 0.42;
  const syBase = h * 0.62;
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(sx, syBase);
  ctx.lineTo(sx + sw, syBase);
  ctx.stroke();

  ctx.strokeStyle = unstable ? '#FF7D6B' : '#7DE2AC';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let i = 0; i <= 140; i++) {
    const t = (i / 140) * 8;
    const damp = unstable ? -0.09 : Math.max(0.15, 0.9 - K * 0.28);
    const val = 1 - Math.exp(-damp * t) * Math.cos(3.2 * t);
    const px = sx + (i / 140) * sw;
    const py = syBase - val * 72;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillStyle = unstable ? '#FF7D6B' : '#7DE2AC';
  ctx.fillText(
    `Gain K = ${K.toFixed(1)}×  |  Phase Margin ≈ ${pmDeg}°  (${unstable ? 'UNSTABLE RINGING' : 'STABLE SETTLED'})`,
    w * 0.08,
    h * 0.24
  );
}

function drawActionPotentialScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  { globalTime, paramValue }: RenderState
) {
  const ox = w * 0.1;
  const gw = w * 0.82;
  const restY = h * 0.66;
  const threshY = h * 0.56;
  const peakY = h * 0.28;
  const triggered = paramValue >= 15; // -70 + 15 = -55 mV threshold

  // Threshold line (-55 mV)
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = 'rgba(230,201,138,0.5)';
  ctx.beginPath();
  ctx.moveTo(ox, threshY);
  ctx.lineTo(ox + gw, threshY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Voltage trace
  ctx.strokeStyle = triggered ? '#7DE2AC' : '#E6C98A';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 200; i++) {
    const u = i / 200;
    let y = restY;
    if (!triggered) {
      y = restY - (paramValue / 15) * (restY - threshY) * Math.exp(-Math.pow((u - 0.25) / 0.08, 2));
    } else {
      if (u < 0.22) y = restY;
      else if (u < 0.32) y = restY - ((u - 0.22) / 0.1) * (restY - peakY);
      else if (u < 0.52) y = peakY + ((u - 0.32) / 0.2) * (restY + 26 - peakY);
      else y = restY + 26 * Math.exp(-(u - 0.52) * 8);
    }
    const px = ox + u * gw;
    if (i === 0) ctx.moveTo(px, y);
    else ctx.lineTo(px, y);
  }
  ctx.stroke();

  // Traveling excitation dot
  const uDot = (globalTime * 0.28) % 1;
  let yDot = restY;
  if (!triggered) {
    yDot = restY - (paramValue / 15) * (restY - threshY) * Math.exp(-Math.pow((uDot - 0.25) / 0.08, 2));
  } else {
    if (uDot < 0.22) yDot = restY;
    else if (uDot < 0.32) yDot = restY - ((uDot - 0.22) / 0.1) * (restY - peakY);
    else if (uDot < 0.52) yDot = peakY + ((uDot - 0.32) / 0.2) * (restY + 26 - peakY);
    else yDot = restY + 26 * Math.exp(-(uDot - 0.52) * 8);
  }
  ctx.fillStyle = '#FF7D6B';
  ctx.beginPath();
  ctx.arc(ox + uDot * gw, yDot, 6.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillStyle = triggered ? '#7DE2AC' : '#FF7D6B';
  ctx.fillText(
    triggered
      ? `Stimulus +${paramValue} mV crosses −55 mV → FULL +35 mV All-or-None Spike!`
      : `Stimulus +${paramValue} mV stays below −55 mV threshold → Fades locally`,
    ox,
    h * 0.22
  );
}

function drawMohrCircleScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  { paramValue }: RenderState
) {
  const thetaDeg = paramValue;
  const twoTheta = (2 * thetaDeg * Math.PI) / 180;

  // Left: Physical Stress Element rotated by theta
  const bx = w * 0.24;
  const by = h * 0.55;
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(-(thetaDeg * Math.PI) / 180);
  ctx.strokeStyle = '#E6C98A';
  ctx.lineWidth = 2.5;
  ctx.fillStyle = 'rgba(20,59,46,0.8)';
  ctx.fillRect(-34, -34, 68, 68);
  ctx.strokeRect(-34, -34, 68, 68);
  drawArrow(ctx, 34, 0, 62, 0, '#7DE2AC', 2.4);
  ctx.restore();

  // Right: Mohr's Circle rotated by 2*theta
  const cx = w * 0.66;
  const cy = h * 0.55;
  const R = 82;

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.moveTo(cx - R * 1.4, cy);
  ctx.lineTo(cx + R * 1.4, cy);
  ctx.moveTo(cx - R * 0.85, cy - R * 1.25);
  ctx.lineTo(cx - R * 0.85, cy + R * 1.25);
  ctx.stroke();

  ctx.strokeStyle = '#E6C98A';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();

  const x1 = cx + R * Math.cos(twoTheta);
  const y1 = cy - R * Math.sin(twoTheta);
  const x2 = cx - R * Math.cos(twoTheta);
  const y2 = cy + R * Math.sin(twoTheta);

  ctx.strokeStyle = '#7DE2AC';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.fillStyle = '#FF7D6B';
  ctx.beginPath();
  ctx.arc(x1, y1, 6, 0, Math.PI * 2);
  ctx.arc(x2, y2, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillStyle = '#FAF6EC';
  ctx.fillText(`Physical Plane θ = ${thetaDeg}°   →   Mohr Angle 2θ = ${(thetaDeg * 2) % 360}°`, w * 0.08, h * 0.24);
}

function drawNashMatrixScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  { paramValue }: RenderState
) {
  const T = paramValue; // Temptation to defect
  const R = 4; // Mutual cooperate
  const P = 2; // Mutual defect
  const S = 0; // Sucker payoff

  const gx = w * 0.24;
  const gy = h * 0.34;
  const cw = w * 0.26;
  const ch = h * 0.21;

  const nashIsDefect = T > R;
  const cells = [
    { r: 0, c: 0, text: `(${R}, ${R}) Cooperate`, nash: !nashIsDefect, pareto: true },
    { r: 0, c: 1, text: `(${S}, ${T}) A Exploited`, nash: false, pareto: false },
    { r: 1, c: 0, text: `(${T}, ${S}) A Tempted`, nash: false, pareto: false },
    { r: 1, c: 1, text: `(${P}, ${P}) Mutual Defect`, nash: nashIsDefect, pareto: false },
  ];

  cells.forEach((cell) => {
    const x = gx + cell.c * cw;
    const y = gy + cell.r * ch;
    ctx.fillStyle = cell.nash ? 'rgba(130, 40, 1, 0.55)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(x, y, cw - 6, ch - 6);
    ctx.strokeStyle = cell.nash ? '#FF7D6B' : 'rgba(230,201,138,0.4)';
    ctx.lineWidth = cell.nash ? 3 : 1.5;
    ctx.strokeRect(x, y, cw - 6, ch - 6);

    ctx.fillStyle = '#FAF6EC';
    ctx.font = 'bold 12px "JetBrains Mono", monospace';
    ctx.fillText(cell.text, x + 12, y + ch * 0.45);
    if (cell.nash) {
      ctx.fillStyle = '#E6C98A';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText('★ NASH LOCK', x + 12, y + ch * 0.72);
    }
  });

  ctx.fillStyle = nashIsDefect ? '#FF7D6B' : '#7DE2AC';
  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillText(
    nashIsDefect
      ? `T=${T} > R=${R}: Defect dominates, locking into suboptimal (2, 2)!`
      : `T=${T} ≤ R=${R}: Cooperation becomes stable Nash Equilibrium (4, 4)!`,
    w * 0.12,
    h * 0.24
  );
}

function drawBayesMatrixScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  { paramValue }: RenderState
) {
  const N = 10000;
  const prev = paramValue / 100;
  const sens = 0.98;
  const fpr = 0.03;

  const tp = Math.round(N * prev * sens);
  const fp = Math.round(N * (1 - prev) * fpr);
  const posterior = tp / Math.max(1, tp + fp);

  const bx = w * 0.14;
  const barW = w * 0.72;
  const tpWidth = (tp / Math.max(1, tp + fp)) * barW;

  ctx.fillStyle = '#7DE2AC';
  ctx.fillRect(bx, h * 0.44, tpWidth, 44);
  ctx.fillStyle = '#FF7D6B';
  ctx.fillRect(bx + tpWidth, h * 0.44, barW - tpWidth, 44);

  ctx.font = 'bold 13px "JetBrains Mono", monospace';
  ctx.fillStyle = '#FAF6EC';
  ctx.fillText(`True Positives: ${tp}`, bx, h * 0.40);
  ctx.fillStyle = '#FF7D6B';
  ctx.fillText(`False Alarms: ${fp}`, bx + barW - 150, h * 0.40);

  ctx.fillStyle = '#E6C98A';
  ctx.fillText(
    `Prevalence ${paramValue.toFixed(1)}% (98% Sensitive Test) ⇒ True P(Disease | +) = ${(posterior * 100).toFixed(1)}%`,
    bx,
    h * 0.66
  );
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 2.5,
  shortenEnd = 0
) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const ex = x2 - Math.cos(angle) * shortenEnd;
  const ey = y2 - Math.sin(angle) * shortenEnd;

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(ex, ey);
  ctx.stroke();

  const head = 9;
  ctx.beginPath();
  ctx.moveTo(ex, ey);
  ctx.lineTo(ex - head * Math.cos(angle - Math.PI / 6), ey - head * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(ex - head * Math.cos(angle + Math.PI / 6), ey - head * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
}
