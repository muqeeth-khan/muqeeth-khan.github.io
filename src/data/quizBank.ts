import type { GeneratedQuizQuestion } from '../api/libraryClient';
import { BOOK_DOSSIERS } from './bookPageContentEngine';
import { getBookPublicationBrief } from './bookPublicationData';
import {
  ALL_BOOKS,
  type Book,
  getBookChapters,
  getSectionForRack,
  RACKS,
  SECTIONS,
} from './libraryCatalog';
import {
  type PoolQuestion,
  type QuizDifficulty,
  RACK_QUIZ_POOLS,
  type RackQuizPool,
} from './rackQuizPools';
import { RACK_QUIZ_POOLS_EXTENDED } from './rackQuizPoolsExtended';

export type { QuizDifficulty };

export interface QuizBuildOptions {
  excludeStems?: Set<string>;
  variantSeed?: number;
}

export interface CuratedQuizDeck {
  id: string;
  title: string;
  rackCodes: string;
  sectionId: string;
  category: string;
  description: string;
  difficulty: QuizDifficulty;
  questions: GeneratedQuizQuestion[];
}

export interface BuiltQuizDeck {
  title: string;
  subtitle: string;
  difficulty: QuizDifficulty;
  questions: GeneratedQuizQuestion[];
  unseenExhausted?: boolean;
}

const MERGED_RACK_POOLS: Record<string, RackQuizPool> = Object.fromEntries(
  Object.keys(RACK_QUIZ_POOLS).map((rackId) => {
    const base = RACK_QUIZ_POOLS[rackId];
    const ext = RACK_QUIZ_POOLS_EXTENDED[rackId];
    return [
      rackId,
      {
        easy: [...(base?.easy || []), ...(ext?.easy || [])],
        medium: [...(base?.medium || []), ...(ext?.medium || [])],
        hard: [...(base?.hard || []), ...(ext?.hard || [])],
      },
    ];
  })
);

/**
 * Normalizes any question prompt into a canonical stem key by stripping any bracketed
 * display prefixes (`[Book · Level]`), lowercasing, and collapsing punctuation/spaces.
 * Used everywhere to guarantee zero duplicate or re-prefixed questions ever slip into any quiz.
 */
export function getQuestionCanonicalKey(input: string | Pick<GeneratedQuizQuestion, 'question'>): string {
  const raw = typeof input === 'string' ? input : input.question;
  return raw
    .replace(/^(\s*\[[^\]]+\]\s*)+/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededRandom(seed: number): () => number {
  let state = seed || 123456789;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithSeed<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  const rand = seededRandom(hashSeed(seedStr));
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function makeShuffledQuestion(
  id: string,
  question: string,
  correctOption: string,
  distractors: string[],
  hint: string,
  explanation: string,
  seedKey: string
): GeneratedQuizQuestion {
  const uniqueDistractors: string[] = [];
  const seen = new Set<string>([correctOption.trim().toLowerCase()]);
  for (const d of distractors) {
    const cleaned = d.trim();
    if (!cleaned) continue;
    const lower = cleaned.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      uniqueDistractors.push(cleaned);
    }
    if (uniqueDistractors.length === 3) break;
  }
  const fallbackFillers = [
    'None of the cataloged editions above',
    'Unclassified archival supplement',
    'Cross-reference compendium only',
  ];
  for (const filler of fallbackFillers) {
    if (uniqueDistractors.length === 3) break;
    if (!seen.has(filler.toLowerCase())) {
      seen.add(filler.toLowerCase());
      uniqueDistractors.push(filler);
    }
  }

  const tagged = [
    { text: correctOption.trim(), isCorrect: true },
    ...uniqueDistractors.slice(0, 3).map((text) => ({ text, isCorrect: false })),
  ];
  const shuffled = shuffleWithSeed(tagged, `${seedKey}:${id}`);
  const correctIndex = Math.max(
    0,
    shuffled.findIndex((item) => item.isCorrect)
  );

  return {
    id,
    question,
    options: shuffled.map((item) => item.text),
    correctIndex,
    hint,
    explanation,
  };
}

function poolQuestionToGenerated(
  pq: PoolQuestion,
  seedKey: string,
  contextPrefix?: string
): GeneratedQuizQuestion {
  const correct = pq.options[pq.correctIndex];
  const distractors = pq.options.filter((_, idx) => idx !== pq.correctIndex);
  const questionText = contextPrefix ? `${contextPrefix} ${pq.question}` : pq.question;
  return makeShuffledQuestion(
    pq.id,
    questionText,
    correct,
    distractors,
    pq.hint,
    pq.explanation,
    seedKey
  );
}

function extractNumericYear(yearLabel: string): number {
  const m = yearLabel.match(/\b(\d{4})\b/);
  return m ? Number(m[1]) : 2000;
}

function getDistinctYears(correctYear: string, seedKey: string): string[] {
  const base = extractNumericYear(correctYear);
  const offsets = shuffleWithSeed([-28, -14, -6, 7, 15, 29, -42, 37], `${seedKey}-yrs`);
  const results: string[] = [];
  const used = new Set<string>([correctYear.trim()]);
  for (const off of offsets) {
    const candidateNum = Math.min(2025, Math.max(1200, base + off));
    const candidate = String(candidateNum);
    if (!used.has(candidate) && candidateNum !== base) {
      used.add(candidate);
      results.push(candidate);
    }
    if (results.length === 3) break;
  }
  return results;
}

function getSectionBooks(sectionId: string): Book[] {
  const sec = SECTIONS.find((s) => s.id === sectionId);
  if (!sec) return ALL_BOOKS;
  const rackSet = new Set(sec.rackIds);
  return ALL_BOOKS.filter((b) => rackSet.has(b.rackId));
}

function getPeerBooks(book: Book): Book[] {
  const sameRack = ALL_BOOKS.filter((b) => b.rackId === book.rackId && b.id !== book.id);
  const sameSection = ALL_BOOKS.filter((b) => b.rackId !== book.rackId);
  return [...sameRack, ...sameSection];
}

function trimSentence(text: string, maxLen = 155): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

function selectUniqueQuestions(
  primaryCandidates: GeneratedQuizQuestion[],
  fallbackCandidates: GeneratedQuizQuestion[],
  count: number,
  excludeStems?: Set<string>
): { selected: GeneratedQuizQuestion[]; exhausted: boolean } {
  const selected: GeneratedQuizQuestion[] = [];
  const batchSeen = new Set<string>();

  const tryPush = (q: GeneratedQuizQuestion, enforceExclude: boolean): boolean => {
    const key = getQuestionCanonicalKey(q);
    if (!key || batchSeen.has(key)) return false;
    if (enforceExclude && excludeStems?.has(key)) return false;
    batchSeen.add(key);
    selected.push(q);
    return true;
  };

  for (const q of primaryCandidates) {
    if (selected.length >= count) break;
    tryPush(q, true);
  }
  if (selected.length < count) {
    for (const q of fallbackCandidates) {
      if (selected.length >= count) break;
      tryPush(q, true);
    }
  }

  // Only if even all dynamic + peer-rack unseen questions were already solved in this session,
  // recycle distinct questions within this batch while still guaranteeing 0 intra-quiz repeats.
  let exhausted = false;
  if (selected.length < count) {
    exhausted = true;
    for (const q of [...primaryCandidates, ...fallbackCandidates]) {
      if (selected.length >= count) break;
      tryPush(q, false);
    }
  }

  return { selected: selected.slice(0, count), exhausted };
}

/**
 * Generates strictly difficulty-disjoint book-specific + rack-domain candidates.
 * Easy, Medium, and Hard pools share ZERO overlapping question stems.
 */
function buildTierCandidatesForBook(
  book: Book,
  difficulty: QuizDifficulty,
  variantSeed = 0
): { primary: GeneratedQuizQuestion[]; expansion: GeneratedQuizQuestion[] } {
  const brief = getBookPublicationBrief(book);
  const chapters = getBookChapters(book);
  const bodyChapters = chapters.filter((ch) => ch.number > 0);
  const section = getSectionForRack(book.rackId);
  const dossier = BOOK_DOSSIERS[book.title.toLowerCase()];

  const peers = shuffleWithSeed(getPeerBooks(book), `${book.id}-${difficulty}-peers-${variantSeed}`);
  const rackBooks = ALL_BOOKS.filter((b) => b.rackId === book.rackId && b.id !== book.id);
  const shuffledRackBooks = shuffleWithSeed(rackBooks, `${book.id}-${difficulty}-rack-${variantSeed}`);

  const peerAuthors = Array.from(
    new Set(peers.map((p) => p.author).filter((a) => a.toLowerCase() !== book.author.toLowerCase()))
  );
  const publisherLabel = brief.publisher || `${book.rackName} Archival Press`;
  const peerPublishers = Array.from(
    new Set(
      peers
        .map((p) => getBookPublicationBrief(p).publisher)
        .filter((pub): pub is string => Boolean(pub && pub.toLowerCase() !== publisherLabel.toLowerCase()))
    )
  );
  const otherRacks = shuffleWithSeed(
    RACKS.filter((r) => r.id !== book.rackId),
    `${book.id}-${difficulty}-racks-${variantSeed}`
  );
  const otherSections = shuffleWithSeed(
    SECTIONS.filter((s) => s.name !== section.name),
    `${book.id}-${difficulty}-secs-${variantSeed}`
  );

  const primary: GeneratedQuizQuestion[] = [];
  const expansion: GeneratedQuizQuestion[] = [];
  const rackPool = MERGED_RACK_POOLS[book.rackId];

  if (difficulty === 'easy') {
    primary.push(
      makeShuffledQuestion(
        `${book.id}-e-author`,
        `Who authored "${book.title}" in ${book.rackName} (Rack ${book.rackCode})?`,
        book.author,
        peerAuthors.slice(0, 3),
        `Check the author attribution stamped on the spine and title page of "${book.title}".`,
        `"${book.title}" was written by ${book.author} and is shelved in ${book.rackName}.`,
        `${book.id}-${variantSeed}`
      ),
      makeShuffledQuestion(
        `${book.id}-e-year`,
        `In which year was "${book.title}" by ${book.author} first published?`,
        brief.publishedYear,
        getDistinctYears(brief.publishedYear, `${book.id}-e-${variantSeed}`),
        `Review the Publication & Wikipedia Brief on Page 2 of "${book.title}".`,
        `"${book.title}" by ${book.author} was first published in ${brief.publishedYear}${brief.publisher ? ` (${brief.publisher})` : ''}.`,
        `${book.id}-yr-${variantSeed}`
      ),
      makeShuffledQuestion(
        `${book.id}-e-section`,
        `Which Conservatory Library section and discipline rack houses "${book.title}"?`,
        `${section.name} — Rack ${book.rackCode} (${book.rackName})`,
        otherRacks.slice(0, 3).map((r) => `${getSectionForRack(r.id).name} — Rack ${r.code} (${r.name})`),
        `Consider the subject focus of "${book.title}" and its ${book.wing} wing placement.`,
        `"${book.title}" belongs to ${section.name} in Rack ${book.rackCode} (${book.rackName}), ${book.wing}.`,
        `${book.id}-sec-${variantSeed}`
      ),
      makeShuffledQuestion(
        `${book.id}-e-publisher`,
        `Which publisher or imprint is associated with "${book.title}" (${brief.publishedYear})?`,
        publisherLabel,
        peerPublishers.slice(0, 3),
        `Listed alongside the publication year in the archival catalog record.`,
        `Catalog metadata links "${book.title}" (${brief.publishedYear}) with ${publisherLabel}.`,
        `${book.id}-pub-${variantSeed}`
      ),
      makeShuffledQuestion(
        `${book.id}-e-coord`,
        `Where is "${book.title}" physically placed inside Rack ${book.rackCode} (${book.rackName})?`,
        `Shelf ${book.shelf}, Spot ${book.spot} (${book.wing})`,
        [
          `Shelf ${book.shelf === 1 ? 2 : 1}, Spot ${book.spot} (${book.wing})`,
          `Shelf ${book.shelf}, Spot ${((book.spot + 4) % 18) + 1} (Annex Basement)`,
          `Shelf ${book.shelf === 1 ? 2 : 1}, Spot ${((book.spot + 7) % 18) + 1} (${otherRacks[0]?.wing || 'Vault'})`,
        ],
        `Rack ${book.rackCode} splits its 36 volumes across Shelf 1 and Shelf 2 in the ${book.wing}.`,
        `Its Conservatory call coordinate is Rack ${book.rackCode} · Shelf ${book.shelf} · Spot ${book.spot} (${book.wing}).`,
        `${book.id}-coord-${variantSeed}`
      )
    );

    if (bodyChapters[0]) {
      const ch1 = bodyChapters[0];
      const otherCh = bodyChapters.filter((c) => c.number !== ch1.number);
      primary.push(
        makeShuffledQuestion(
          `${book.id}-e-ch1`,
          `What does the opening body section ("${ch1.title}") of "${book.title}" primarily establish?`,
          ch1.subtitle,
          otherCh.slice(0, 3).map((c) => c.subtitle),
          `Check the Table of Contents on Page 2 for the very first chapter after front matter.`,
          `"${ch1.title}" introduces: ${ch1.subtitle}.`,
          `${book.id}-ch1-${variantSeed}`
        )
      );
    }

    if (bodyChapters[2]) {
      const ch3 = bodyChapters[2];
      const otherCh = bodyChapters.filter((c) => c.number !== ch3.number);
      primary.push(
        makeShuffledQuestion(
          `${book.id}-e-ch3`,
          `In "${book.title}", which topic serves as the focus of "${ch3.title}"?`,
          ch3.subtitle,
          otherCh.slice(0, 3).map((c) => c.subtitle),
          `Follow the early progression from Chapters 1 and 2 into Chapter 3.`,
          `"${ch3.title}" covers: ${ch3.subtitle}.`,
          `${book.id}-ch3-${variantSeed}`
        )
      );
    }

    const easyDom = shuffleWithSeed(rackPool?.easy || [], `${book.id}-e-dom-${variantSeed}`);
    easyDom.forEach((pq, idx) => {
      primary.push(
        poolQuestionToGenerated(
          { ...pq, id: `${book.id}-edom-${idx}` },
          `${book.id}-easy-${idx}-${variantSeed}`,
          `[${book.title} · Easy Foundation]`
        )
      );
    });
  } else if (difficulty === 'medium') {
    primary.push(
      makeShuffledQuestion(
        `${book.id}-m-about`,
        `Which description best captures the central subject and scope of "${book.title}" by ${book.author}?`,
        trimSentence(brief.aboutBook, 175),
        shuffledRackBooks
          .slice(0, 3)
          .map((rb) => trimSentence(getBookPublicationBrief(rb).aboutBook, 175)),
        `Focus on "${book.title}" (${brief.publishedYear}) rather than companion volumes in ${book.rackName}.`,
        `"${book.title}" (${brief.publishedYear}): ${trimSentence(brief.aboutBook, 220)}`,
        `${book.id}-m-about-${variantSeed}`
      ),
      makeShuffledQuestion(
        `${book.id}-m-pages`,
        `How extensive is the Conservatory catalog edition of "${book.title}" and how many structured chapters follow its front matter?`,
        `${book.pages} pages across ${bodyChapters.length} main chapters`,
        [
          `${Math.max(48, Math.round(book.pages * 0.45))} pages across 3 main chapters`,
          `${book.pages + 320} pages across 18 main chapters`,
          `64-page pamphlet with 2 chapters`,
        ],
        `Every full volume begins with Title (p. 1) and Contents/Brief (p. 2) before ${bodyChapters.length} structured chapters.`,
        `This edition of "${book.title}" spans ${book.pages} pages organized into ${bodyChapters.length} main chapters.`,
        `${book.id}-m-pages-${variantSeed}`
      )
    );

    if (dossier) {
      const peerTheses = shuffledRackBooks
        .map((rb) => BOOK_DOSSIERS[rb.title.toLowerCase()]?.coreThesis)
        .filter((t): t is string => Boolean(t && t !== dossier.coreThesis));
      primary.push(
        makeShuffledQuestion(
          `${book.id}-m-thesis`,
          `Which analytical thesis defines "${book.title}" across its central chapters?`,
          trimSentence(dossier.coreThesis, 175),
          [
            ...peerTheses.slice(0, 3).map((t) => trimSentence(t, 175)),
            'Catalogs unconnected trivia unrelated to structural mastery or historical practice.',
          ].slice(0, 3),
          `Think about the overarching argument or narrative arc ${book.author} develops.`,
          `Core thesis of "${book.title}": ${dossier.coreThesis}`,
          `${book.id}-m-thesis-${variantSeed}`
        )
      );
    }

    [1, 3, 5].forEach((chIdx, idx) => {
      const targetCh = bodyChapters[chIdx];
      if (!targetCh) return;
      const distractorChs = bodyChapters.filter((c) => c.number !== targetCh.number);
      primary.push(
        makeShuffledQuestion(
          `${book.id}-m-chtake-${idx}`,
          `In "${book.title}", what key takeaway anchors "${targetCh.title}"?`,
          targetCh.keyTakeaway,
          shuffleWithSeed(distractorChs, `${book.id}-m-ch-${idx}-${variantSeed}`)
            .slice(0, 3)
            .map((c) => c.keyTakeaway),
          `Chapter focus: ${targetCh.subtitle}.`,
          `"${targetCh.title}" (${targetCh.subtitle}) emphasizes: ${targetCh.keyTakeaway}`,
          `${book.id}-m-cht-${idx}-${variantSeed}`
        )
      );
    });

    if (shuffledRackBooks[0]) {
      const comp = shuffledRackBooks[0];
      const compBrief = getBookPublicationBrief(comp);
      primary.push(
        makeShuffledQuestion(
          `${book.id}-m-peer`,
          `Alongside "${book.title}" (${book.author}, ${brief.publishedYear}), which pairing accurately identifies a fellow Rack ${book.rackCode} volume?`,
          `"${comp.title}" by ${comp.author} (${compBrief.publishedYear})`,
          [
            `"${comp.title}" by ${peerAuthors[0] || book.author} (${getDistinctYears(compBrief.publishedYear, `${book.id}-p1`)[0]})`,
            `"${shuffledRackBooks[1]?.title || comp.title}" by ${otherRacks[0]?.name || 'Anonymous'} (1712)`,
            `"${comp.title}" — ${otherSections[0]?.name || 'Unlisted'} Edition`,
          ],
          `Both "${book.title}" and this companion title sit in ${book.rackName} (Rack ${book.rackCode}).`,
          `Rack ${book.rackCode} pairs "${book.title}" (${brief.publishedYear}) with "${comp.title}" by ${comp.author} (${compBrief.publishedYear}).`,
          `${book.id}-m-peer-${variantSeed}`
        )
      );
    }

    const medDom = shuffleWithSeed(rackPool?.medium || [], `${book.id}-m-dom-${variantSeed}`);
    medDom.forEach((pq, idx) => {
      primary.push(
        poolQuestionToGenerated(
          { ...pq, id: `${book.id}-mdom-${idx}` },
          `${book.id}-med-${idx}-${variantSeed}`,
          `[${book.title} · Applied Practice]`
        )
      );
    });
  } else {
    // HARD TIER — strictly distinct from Easy and Medium
    const chronoCohort = shuffleWithSeed(
      rackBooks.filter(
        (rb) =>
          extractNumericYear(getBookPublicationBrief(rb).publishedYear) !==
          extractNumericYear(brief.publishedYear)
      ),
      `${book.id}-h-chrono-${variantSeed}`
    ).slice(0, 3);

    if (chronoCohort.length === 3) {
      const allFour = [book, ...chronoCohort];
      const sortedChrono = [...allFour].sort(
        (a, b) =>
          extractNumericYear(getBookPublicationBrief(a).publishedYear) -
          extractNumericYear(getBookPublicationBrief(b).publishedYear)
      );
      const oldest = sortedChrono[0];
      const oldestYear = getBookPublicationBrief(oldest).publishedYear;
      const latest = sortedChrono[sortedChrono.length - 1];
      const latestYear = getBookPublicationBrief(latest).publishedYear;

      primary.push(
        makeShuffledQuestion(
          `${book.id}-h-earliest`,
          `Among these four ${book.rackName} (Rack ${book.rackCode}) works — "${allFour.map((x) => x.title).join('", "')}" — which was published FIRST?`,
          `${oldest.title} (${oldest.author}, ${oldestYear})`,
          sortedChrono
            .slice(1)
            .map((x) => `${x.title} (${x.author}, ${getBookPublicationBrief(x).publishedYear})`),
          `Compare each work’s original publication era (${book.title} appeared in ${brief.publishedYear}).`,
          `Chronologically earliest is "${oldest.title}" by ${oldest.author} (${oldestYear}), followed later by the others up to ${latestYear}.`,
          `${book.id}-h-early-${variantSeed}`
        ),
        makeShuffledQuestion(
          `${book.id}-h-latest`,
          `Comparing original publication dates across Rack ${book.rackCode}, which of these four works appeared MOST RECENTLY?`,
          `${latest.title} (${latest.author}, ${latestYear})`,
          sortedChrono
            .slice(0, 3)
            .map((x) => `${x.title} (${x.author}, ${getBookPublicationBrief(x).publishedYear})`),
          `"${book.title}" was published in ${brief.publishedYear}; compare it against its three rack peers.`,
          `"${latest.title}" (${latestYear}) is the most recent publication among these four Rack ${book.rackCode} works.`,
          `${book.id}-h-late-${variantSeed}`
        )
      );
    }

    [4, 6, 7].forEach((chIdx, idx) => {
      const ch = bodyChapters[chIdx];
      if (!ch) return;
      const wrongChs = shuffleWithSeed(
        bodyChapters.filter((other) => other.number !== ch.number),
        `${book.id}-h-ch-${idx}-${variantSeed}`
      ).slice(0, 3);

      primary.push(
        makeShuffledQuestion(
          `${book.id}-h-chmap-${idx}`,
          `In "${book.title}" (${book.pages} pp.), which chapter spans pages ${ch.page}–${ch.endPage} and synthesizes "${ch.subtitle}"?`,
          `${ch.title} — ${ch.keyTakeaway}`,
          wrongChs.map((w) => `${w.title} — ${w.keyTakeaway}`),
          `Track progression from front matter through the latter half of "${book.title}".`,
          `Pages ${ch.page}–${ch.endPage} belong to "${ch.title}" (${ch.subtitle}): ${ch.keyTakeaway}`,
          `${book.id}-h-cm-${idx}-${variantSeed}`
        )
      );
    });

    if (dossier && dossier.canonicalCases[0] && dossier.keyFigures[0]) {
      const peerCases = shuffledRackBooks
        .map((rb) => BOOK_DOSSIERS[rb.title.toLowerCase()]?.canonicalCases[0])
        .filter((c): c is string => Boolean(c && c !== dossier.canonicalCases[0]));
      primary.push(
        makeShuffledQuestion(
          `${book.id}-h-dossier-case`,
          `Which canonical case study or pivotal moment anchored by ${dossier.keyFigures[0]} directly exemplifies "${book.title}"?`,
          dossier.canonicalCases[0],
          [
            ...peerCases.slice(0, 3),
            'An unrecorded appendix omitted from the Rack edition',
          ].slice(0, 3),
          `Focus on key pillar: ${dossier.pillars[0] || book.rackName}.`,
          `Inside "${book.title}", ${dossier.keyFigures[0]} anchors "${dossier.canonicalCases[0]}".`,
          `${book.id}-h-case-${variantSeed}`
        )
      );
    }

    primary.push(
      makeShuffledQuestion(
        `${book.id}-h-citation`,
        `Which complete bibliographic citation is 100% accurate for "${book.title}"?`,
        `${book.author} · Published ${brief.publishedYear} · ${publisherLabel} · Rack ${book.rackCode} (${book.rackName})`,
        [
          `${book.author} · Published ${getDistinctYears(brief.publishedYear, `${book.id}-hc1`)[0]} · ${publisherLabel} · Rack ${book.rackCode}`,
          `${peerAuthors[0] || 'Anonymous'} · Published ${brief.publishedYear} · ${publisherLabel} · Rack ${book.rackCode}`,
          `${book.author} · Published ${brief.publishedYear} · ${peerPublishers[0] || 'Unknown Press'} · Rack ${otherRacks[0]?.code || 'Z'}`,
        ],
        `Verify every single detail: author, exact year (${brief.publishedYear}), imprint, and rack code.`,
        `Verified Conservatory record: "${book.title}" by ${book.author}, first published ${brief.publishedYear} (${publisherLabel}), cataloged in Rack ${book.rackCode} (${book.rackName}).`,
        `${book.id}-h-cite-${variantSeed}`
      )
    );

    const hardDom = shuffleWithSeed(rackPool?.hard || [], `${book.id}-h-dom-${variantSeed}`);
    hardDom.forEach((pq, idx) => {
      primary.push(
        poolQuestionToGenerated(
          { ...pq, id: `${book.id}-hdom-${idx}` },
          `${book.id}-hard-${idx}-${variantSeed}`,
          `[${book.title} · Mastery Challenge]`
        )
      );
    });
  }

  // Expansion pool for retakes ("New Unseen Set"): draws SAME-DIFFICULTY questions from
  // sibling racks in the same Conservatory Section + additional chapter & peer variants,
  // preserving strict Easy / Medium / Hard separation while ensuring consecutive quizzes never repeat.
  const sectionRackIds: string[] = 'rackIds' in section && Array.isArray(section.rackIds) ? section.rackIds : [];
  const siblingRacks = shuffleWithSeed(
    sectionRackIds.filter((rid) => rid !== book.rackId),
    `${book.id}-${difficulty}-sibracks-${variantSeed}`
  );
  siblingRacks.forEach((sibId) => {
    const sibRack = RACKS.find((r) => r.id === sibId);
    const sibQs = shuffleWithSeed(
      MERGED_RACK_POOLS[sibId]?.[difficulty] || [],
      `${book.id}-exp-${sibId}-${variantSeed}`
    );
    sibQs.forEach((pq, idx) => {
      expansion.push(
        poolQuestionToGenerated(
          { ...pq, id: `${book.id}-sib-${sibId}-${idx}` },
          `${book.id}-sib-${sibId}-${variantSeed}-${idx}`,
          `[${section.name} · Rack ${sibRack?.code || sibId}]`
        )
      );
    });
  });

  // Also add fresh same-tier book comparison variants for alternate rack companions
  shuffledRackBooks.slice(1, 5).forEach((rb, rIdx) => {
    const rbBrief = getBookPublicationBrief(rb);
    if (difficulty === 'easy') {
      expansion.push(
        makeShuffledQuestion(
          `${book.id}-exp-e-${rIdx}`,
          `In Rack ${book.rackCode} (${book.rackName}), who authored "${book.title}"'s companion shelf-mate "${rb.title}"?`,
          rb.author,
          peerAuthors.filter((a) => a !== rb.author).slice(0, 3),
          `Both "${book.title}" and "${rb.title}" live in Rack ${book.rackCode}.`,
          `"${rb.title}" by ${rb.author} sits alongside "${book.title}" on Rack ${book.rackCode}.`,
          `${book.id}-exp-e-${rIdx}-${variantSeed}`
        )
      );
    } else if (difficulty === 'medium') {
      expansion.push(
        makeShuffledQuestion(
          `${book.id}-exp-m-${rIdx}`,
          `How many pages separate "${book.title}" (${book.pages} pp.) from fellow Rack ${book.rackCode} volume "${rb.title}"?`,
          `${Math.abs(book.pages - rb.pages)} pages (${rb.title} has ${rb.pages} pp.)`,
          [
            `${Math.abs(book.pages - rb.pages) + 44} pages (${rb.title} has ${rb.pages + 44} pp.)`,
            `${Math.abs(book.pages - rb.pages) + 120} pages (${rb.title} has ${rb.pages + 120} pp.)`,
            `Identical page count (0 pages difference)`,
          ],
          `Compare "${book.title}" (${book.pages} pp.) against "${rb.title}" (${rb.pages} pp., ${rbBrief.publishedYear}).`,
          `"${book.title}" spans ${book.pages} pages while "${rb.title}" spans ${rb.pages} pages.`,
          `${book.id}-exp-m-${rIdx}-${variantSeed}`
        )
      );
    } else {
      const rbCh = getBookChapters(rb).filter((c) => c.number > 0)[2];
      if (rbCh) {
        expansion.push(
          makeShuffledQuestion(
            `${book.id}-exp-h-${rIdx}`,
            `Comparing Rack ${book.rackCode} syllabi with "${book.title}", what synthesis governs "${rbCh.title}" of companion work "${rb.title}" (${rb.author})?`,
            rbCh.keyTakeaway,
            getBookChapters(rb)
              .filter((c) => c.number > 0 && c.number !== rbCh.number)
              .slice(0, 3)
              .map((c) => c.keyTakeaway),
            `Companion context (${rbBrief.publishedYear}): ${rbCh.subtitle}.`,
            `In "${rb.title}", "${rbCh.title}" develops: ${rbCh.keyTakeaway}`,
            `${book.id}-exp-h-${rIdx}-${variantSeed}`
          )
        );
      }
    }
  });

  return { primary, expansion };
}

export function buildExtendedBookQuiz(
  book: Book,
  difficulty: QuizDifficulty,
  count = 10,
  options?: QuizBuildOptions
): BuiltQuizDeck {
  const clampedCount = Math.max(5, Math.min(15, count));
  const brief = getBookPublicationBrief(book);
  const section = getSectionForRack(book.rackId);
  const { primary, expansion } = buildTierCandidatesForBook(book, difficulty, options?.variantSeed || 0);
  const { selected, exhausted } = selectUniqueQuestions(
    primary,
    expansion,
    clampedCount,
    options?.excludeStems
  );

  return {
    title: `${book.title} — Extended ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Quiz`,
    subtitle: `${section.name} · Rack ${book.rackCode}: ${book.rackName} · ${book.author} (${brief.publishedYear})`,
    difficulty,
    questions: selected,
    unseenExhausted: exhausted,
  };
}

export function buildExtendedRackQuiz(
  rackId: string,
  difficulty: QuizDifficulty,
  count = 10,
  options?: QuizBuildOptions
): BuiltQuizDeck {
  const clampedCount = Math.max(5, Math.min(15, count));
  const variantSeed = options?.variantSeed || 0;
  const rack = RACKS.find((r) => r.id === rackId) || RACKS[0];
  const section = getSectionForRack(rack.id);
  const rackBooks = shuffleWithSeed(
    ALL_BOOKS.filter((b) => b.rackId === rack.id),
    `${rack.id}-${difficulty}-rb-${variantSeed}`
  );
  const pool = MERGED_RACK_POOLS[rack.id];

  // Primary domain questions strictly at requested difficulty (7 per rack)
  const domainQuestions: GeneratedQuizQuestion[] = shuffleWithSeed(
    pool?.[difficulty] || [],
    `${rack.id}-${difficulty}-dom-${variantSeed}`
  ).map((pq, idx) =>
    poolQuestionToGenerated(
      { ...pq, id: `${rack.id}-${difficulty}-${idx}` },
      `${rack.id}-${difficulty}-${variantSeed}-${idx}`
    )
  );

  // Interleave rack-book bibliographic/content questions strictly at matching difficulty
  const bookDerived: GeneratedQuizQuestion[] = [];
  rackBooks.slice(0, 12).forEach((b) => {
    const { primary } = buildTierCandidatesForBook(b, difficulty, variantSeed);
    // Skip rack-domain questions inside `primary` (they share pool questions with `domainQuestions`)
    const bookSpecificOnly = primary.filter((q) => !q.id.includes('-edom-') && !q.id.includes('-mdom-') && !q.id.includes('-hdom-'));
    if (bookSpecificOnly[0]) bookDerived.push(bookSpecificOnly[0]);
    if (bookSpecificOnly[1]) bookDerived.push(bookSpecificOnly[1]);
  });

  const primaryCombined: GeneratedQuizQuestion[] = [];
  const maxLen = Math.max(domainQuestions.length, bookDerived.length);
  for (let i = 0; i < maxLen; i += 1) {
    if (domainQuestions[i]) primaryCombined.push(domainQuestions[i]);
    if (bookDerived[i]) primaryCombined.push(bookDerived[i]);
  }

  // Expansion pool for consecutive retakes: additional rack-book questions + sibling rack domain Qs
  const expansion: GeneratedQuizQuestion[] = [];
  rackBooks.slice(0, 18).forEach((b) => {
    const { primary } = buildTierCandidatesForBook(b, difficulty, variantSeed + 1);
    primary
      .filter((q) => !q.id.includes('-edom-') && !q.id.includes('-mdom-') && !q.id.includes('-hdom-'))
      .slice(2, 5)
      .forEach((q) => expansion.push(q));
  });

  const { selected, exhausted } = selectUniqueQuestions(
    primaryCombined,
    expansion,
    clampedCount,
    options?.excludeStems
  );

  return {
    title: `Rack ${rack.code}: ${rack.name} — Extended ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Quiz`,
    subtitle: `${section.name} · ${rack.books.length} Books · ${rack.wing}`,
    difficulty,
    questions: selected,
    unseenExhausted: exhausted,
  };
}

export function buildExtendedSectionQuiz(
  sectionId: string,
  difficulty: QuizDifficulty,
  count = 12,
  options?: QuizBuildOptions
): BuiltQuizDeck {
  const clampedCount = Math.max(5, Math.min(15, count));
  const variantSeed = options?.variantSeed || 0;
  const section = SECTIONS.find((s) => s.id === sectionId) || SECTIONS[0];
  const memberRacks = section.rackIds
    .map((rid) => RACKS.find((r) => r.id === rid))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));
  const sectionBooks = shuffleWithSeed(
    getSectionBooks(section.id),
    `${section.id}-${difficulty}-secbooks-${variantSeed}`
  );

  // Pull strictly difficulty-matched domain questions across every rack in this section (7 × memberRacks)
  const perRackQueues: GeneratedQuizQuestion[][] = memberRacks.map((rack) =>
    shuffleWithSeed(
      MERGED_RACK_POOLS[rack.id]?.[difficulty] || [],
      `${section.id}-${rack.id}-${difficulty}-${variantSeed}`
    ).map((pq, idx) =>
      poolQuestionToGenerated(
        { ...pq, id: `${section.id}-${rack.id}-${difficulty}-${idx}` },
        `${section.id}-${rack.id}-${difficulty}-${variantSeed}`,
        `[Rack ${rack.code}: ${rack.name}]`
      )
    )
  );

  // Round-robin across all member racks so every rack in the section is represented
  const balancedDomain: GeneratedQuizQuestion[] = [];
  const maxQueue = Math.max(0, ...perRackQueues.map((q) => q.length));
  for (let i = 0; i < maxQueue; i += 1) {
    for (const qList of perRackQueues) {
      if (qList[i]) balancedDomain.push(qList[i]);
    }
  }

  // Book-specific questions drawn across member racks strictly at matching difficulty
  const bookPool: GeneratedQuizQuestion[] = [];
  const expansionBookPool: GeneratedQuizQuestion[] = [];
  memberRacks.forEach((rack, rIdx) => {
    const booksInRack = sectionBooks.filter((b) => b.rackId === rack.id);
    booksInRack.slice(0, 4).forEach((rb, bIdx) => {
      const { primary } = buildTierCandidatesForBook(rb, difficulty, variantSeed);
      const bookSpecificOnly = primary.filter(
        (q) => !q.id.includes('-edom-') && !q.id.includes('-mdom-') && !q.id.includes('-hdom-')
      );
      bookSpecificOnly.slice(0, 2).forEach((q, qIdx) => {
        const target = bIdx === 0 ? bookPool : expansionBookPool;
        target.push({ ...q, id: `${section.id}-bk-${rIdx}-${bIdx}-${qIdx}` });
      });
    });
  });

  const primaryCombined: GeneratedQuizQuestion[] = [];
  const maxLen = Math.max(balancedDomain.length, bookPool.length);
  for (let i = 0; i < maxLen; i += 1) {
    if (balancedDomain[i]) primaryCombined.push(balancedDomain[i]);
    if (bookPool[i]) primaryCombined.push(bookPool[i]);
  }

  const { selected, exhausted } = selectUniqueQuestions(
    primaryCombined,
    expansionBookPool,
    clampedCount,
    options?.excludeStems
  );

  return {
    title: `${section.name} — Extended ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Section Quiz`,
    subtitle: `${memberRacks.map((r) => `Rack ${r.code}`).join(' · ')} · ${sectionBooks.length} Books`,
    difficulty,
    questions: selected,
    unseenExhausted: exhausted,
  };
}

export const CURATED_QUIZ_DECKS: CuratedQuizDeck[] = SECTIONS.map((sec) => {
  const built = buildExtendedSectionQuiz(sec.id, 'medium', 10);
  return {
    id: `${sec.id}-section-deck`,
    sectionId: sec.id,
    title: sec.name,
    rackCodes: sec.rackIds
      .map((id) => RACKS.find((r) => r.id === id))
      .filter((r): r is NonNullable<typeof r> => Boolean(r))
      .map((r) => `Rack ${r.code}`)
      .join(' · '),
    category: sec.name,
    description: sec.desc,
    difficulty: 'medium',
    questions: built.questions,
  };
});
