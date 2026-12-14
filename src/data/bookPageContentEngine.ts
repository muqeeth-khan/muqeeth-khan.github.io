import type { ExternalBookInfo } from '../api/libraryClient';
import type { Book, ChapterItem } from './libraryCatalog';

export interface BookDossier {
  coreThesis: string;
  keyFigures: string[];
  pillars: string[];
  canonicalCases: string[];
}

export interface PageStudyData {
  sectionCode: string;
  heading: string;
  bookFocusTag: string;
  paragraphs: string[];
  dataCardLabel: string;
  dataCardTitle: string;
  dataCardBody: string;
  dataCardResult: string;
  studyPrompt: string;
  archiveExcerpt: string | null;
}

export interface PoetryPageData {
  form: string;
  meter: string;
  lines: string[];
  scansionFocus: string;
  commentary: string;
  poetNote: string;
  studyPrompt: string;
}

export interface GeographyPageData {
  region: string;
  coordinates: string;
  climate: string;
  elevationProfile: string;
  basinOrTectonics: string;
  narrative: string;
  fieldTask: string;
  ridgeY1: number;
  ridgeY2: number;
  peakX: number;
  peakY: number;
}

export const BOOK_DOSSIERS: Record<string, BookDossier> = {
  'watchmen': {
    coreThesis: 'Deconstructs costumed heroism through fractured timelines, Cold War paranoia, and moral consequentialism.',
    keyFigures: ['Rorschach', 'Dr. Manhattan', 'Ozymandias', 'Silk Spectre II', 'Nite Owl II'],
    pillars: ['Nine-panel symmetry', 'Doomsday Clock escalation', 'Nonlinear quantum perception', 'Utilitarian catastrophe'],
    canonicalCases: ['The Comedian’s badge in the gutter', 'Mars glass-clock reflection', 'Karnak Antarctic confrontation', 'Tales of the Black Freighter parallel'],
  },
  'naruto, vol. 1': {
    coreThesis: 'Traces an ostracized orphan forging identity and team solidarity inside Hidden Leaf shinobi trials.',
    keyFigures: ['Naruto Uzumaki', 'Sasuke Uchiha', 'Sakura Haruno', 'Kakashi Hatake', 'Iruka Umino'],
    pillars: ['Shadow Clone mastery', 'Team 7 Bell Test', 'Shinobi honor vs. village fear', 'Wave Country bridge vow'],
    canonicalCases: ['Scroll of Seals theft in the night forest', 'Kakashi’s two-bell teamwork trial', 'Zabuza’s Hidden Mist ambush', 'Haku’s Demonic Mirroring Ice Crystals'],
  },
  'one piece, vol. 1': {
    coreThesis: 'Celebrates inherited dreams, loyal fellowship, and defiant freedom across uncharted seas.',
    keyFigures: ['Monkey D. Luffy', 'Roronoa Zoro', 'Nami', 'Shanks', 'Koby'],
    pillars: ['Straw Hat oath', 'Gum-Gum Devil Fruit combat', 'Three-Sword Style discipline', 'East Blue navigator’s map'],
    canonicalCases: ['Foosha Village barroom stand', 'Shells Town Marine yard rescue', 'Orange Town Buggy confrontation', 'Setting sail toward the Grand Line'],
  },
  'a brief history of time': {
    coreThesis: 'Connects relativistic spacetime curvature with quantum uncertainty from the Big Bang to black hole radiation.',
    keyFigures: ['Stephen Hawking', 'Albert Einstein', 'Edwin Hubble', 'Roger Penrose', 'Subrahmanyan Chandrasekhar'],
    pillars: ['Spacetime light cones', 'Hubble cosmic expansion', 'Chandrasekhar collapse limit', 'Hawking thermal evaporation'],
    canonicalCases: ['Galaxies receding via cosmological redshift', 'Virtual pairs splitting at an event horizon', 'Three arrows of time aligning with entropy', 'No-boundary imaginary-time geometry'],
  },
  'cosmos': {
    coreThesis: 'Weaves astronomy, evolutionary biology, and human history to show scientific curiosity as our deepest survival instinct.',
    keyFigures: ['Carl Sagan', 'Eratosthenes', 'Johannes Kepler', 'Christiaan Huygens', 'Hypatia'],
    pillars: ['Cosmic calendar compression', 'Eratosthenes’ shadow circumference', 'Keplerian elliptical orbits', 'Library of Alexandria heritage'],
    canonicalCases: ['Measuring Earth’s radius from Syene and Alexandria noon shadows', 'Spectroscopic decoding of distant starlight', 'Voyager Golden Record interstellar message', 'Pale reflection on planetary stewardship'],
  },
  'the selfish gene': {
    coreThesis: 'Reframes natural selection around replicator survival, kin altruism, and evolutionary stable strategies.',
    keyFigures: ['Richard Dawkins', 'W. D. Hamilton', 'John Maynard Smith', 'Robert Trivers'],
    pillars: ['Replicator immortality', 'Hamilton’s kin selection (rB > C)', 'Prisoner’s dilemma reciprocity', 'Memetic cultural transmission'],
    canonicalCases: ['Hawk-Dove game-theoretic equilibrium', 'Extended phenotype architecture in beavers', 'Vampire bat reciprocal food sharing', 'Sterile worker hymenoptera genetics'],
  },
  'higher engineering mathematics': {
    coreThesis: 'Equips engineers with multivariable calculus, ODEs, transforms, and linear operators for physical modeling.',
    keyFigures: ['B. S. Grewal', 'Leonhard Euler', 'Jean-Baptiste Fourier', 'Pierre-Simon Laplace'],
    pillars: ['Cayley-Hamilton matrix reduction', 'Laplace ODE initial-value solving', 'Fourier half-range series', 'Gauss-Stokes vector flux'],
    canonicalCases: ['Damped harmonic RLC transient via Laplace poles', 'Heat conduction steady-state Fourier coefficients', 'Diagonalizing coupled mechanical stiffness matrices', 'Green’s theorem work along closed planar contours'],
  },
  'calculus': {
    coreThesis: 'Builds single-variable analysis from least upper bounds and epsilon-delta limits to fundamental integration.',
    keyFigures: ['Michael Spivak', 'Augustin-Louis Cauchy', 'Karl Weierstrass', 'Bernhard Riemann'],
    pillars: ['Completeness axiom of reals', 'Uniform continuity on compact sets', 'Mean Value Theorem bounds', 'Darboux upper/lower sums'],
    canonicalCases: ['Constructing continuous nowhere-differentiable curves', 'Rigorous proof of the Fundamental Theorem', 'Radius of convergence for power series', 'Transcendence intuition via Taylor remainders'],
  },
  'linear algebra done right': {
    coreThesis: 'Develops vector spaces, linear maps, and spectral theorems cleanly without premature determinant machinery.',
    keyFigures: ['Sheldon Axler', 'David Hilbert', 'Issai Schur'],
    pillars: ['Invariant subspaces', 'Upper-triangular matrix existence', 'Spectral theorem on inner products', 'Singular Value Decomposition'],
    canonicalCases: ['Proving existence of eigenvalues over complex fields', 'Gram-Schmidt orthonormal projection', 'Minimal polynomial factorization', 'Orthogonal diagonalization of self-adjoint operators'],
  },
  'introduction to algorithms': {
    coreThesis: 'Formalizes asymptotic analysis, balanced structures, graph traversal, and NP-completeness proofs.',
    keyFigures: ['Thomas H. Cormen', 'Charles Leiserson', 'Ronald Rivest', 'Clifford Stein'],
    pillars: ['Loop invariants & Master Theorem', 'Red-black balanced trees', 'Dynamic programming & greedy cuts', 'Maximum-flow min-cut duality'],
    canonicalCases: ['Amortized potential analysis of dynamic tables', 'Bellman-Ford negative-cycle detection', 'Dijkstra priority-queue relaxation', 'Polynomial reductions to 3-SAT'],
  },
  'designing data-intensive apps': {
    coreThesis: 'Unifies storage engines, replication, partitioning, consensus, and stream processing for reliable distributed systems.',
    keyFigures: ['Martin Kleppmann', 'Leslie Lamport', 'Barbara Liskov'],
    pillars: ['LSM-trees vs. B-trees', 'Leaderless quorum tuning', 'Linearizability & total order broadcast', 'Event-sourced stream joins'],
    canonicalCases: ['Write-ahead log crash recovery', 'Split-brain fencing tokens in distributed locks', 'Write-skew anomalies under snapshot isolation', 'Exactly-once stream checkpointing'],
  },
  'engineering thermodynamics': {
    coreThesis: 'Quantifies energy conversion, entropy generation, exergy loss, and power/refrigeration cycles.',
    keyFigures: ['P. K. Nag', 'Sadi Carnot', 'Rudolf Clausius', 'J. Willard Gibbs'],
    pillars: ['Steady-flow energy equation', 'Clausius inequality & availability', 'Rankine & Brayton regenerative cycles', 'Maxwell thermodynamic relations'],
    canonicalCases: ['Reheat-regenerative steam turbine efficiency', 'Adiabatic nozzle choking at Mach 1', 'Vapor-compression COP under subcooling', 'Exergy destruction across throttling valves'],
  },
  'microelectronic circuits': {
    coreThesis: 'Bridges semiconductor junction physics to multi-stage analog amplifiers, feedback loops, and CMOS logic.',
    keyFigures: ['Adel S. Sedra', 'Kenneth C. Smith', 'Barrie Gilbert'],
    pillars: ['Small-signal hybrid-pi & T models', 'Differential pair CMRR', 'Miller pole-splitting compensation', 'CMOS inverter noise margins'],
    canonicalCases: ['Cascode current mirror output impedance', 'Slew-rate vs. unity-gain bandwidth trade-off', 'Class-AB thermal runaway biasing', 'Dynamic flip-flop setup-hold window'],
  },
  'structural analysis': {
    coreThesis: 'Determines load paths, internal moments, deflections, and matrix stiffness responses in trusses and frames.',
    keyFigures: ['R. C. Hibbeler', 'Carlo Alberto Castigliano', 'Hardy Cross'],
    pillars: ['Influence lines for moving loads', 'Virtual work & Castigliano’s theorem', 'Moment distribution iteration', 'Global stiffness matrix assembly'],
    canonicalCases: ['Three-hinged parabolic arch thrust', 'Fixed-end beam settlement moments', 'Symmetric frame sway degrees of freedom', 'Truss zero-force member inspection'],
  },
  'dune': {
    coreThesis: 'Examines ecological engineering, resource monopoly, and the dangers of charismatic prophecy across desert Arrakis.',
    keyFigures: ['Paul Atreides', 'Lady Jessica', 'Chani', 'Stilgar', 'Baron Harkonnen'],
    pillars: ['Water-discipline ethics', 'Spice Melange monopoly', 'Fremen ecological terraforming', 'Prescience vs. free will'],
    canonicalCases: ['Gom Jabbar pain-box trial', 'Harvester rescue from Shai-Hulud', 'Sietch Tabr water rings ritual', 'Storm assault on the Shield Wall'],
  },
  '1984': {
    coreThesis: 'Dissects totalitarian language engineering, historical erasure, and psychological surveillance.',
    keyFigures: ['Winston Smith', 'Julia', 'O’Brien', 'Big Brother'],
    pillars: ['Newspeak vocabulary contraction', 'Doublethink cognitive compliance', 'Memory holes at Minitrue', 'Telescreen panopticon'],
    canonicalCases: ['Rewriting Times back-issues in Cubicle', 'Golden Country illicit meadow meeting', 'Mr. Charrington’s coral paperweight', 'Room 101 psychological breaking point'],
  },
  'sapiens': {
    coreThesis: 'Explains how shared fictions enabled Homo sapiens to scale cooperation from hunter bands to global empires.',
    keyFigures: ['Yuval Noah Harari', 'Hammurabi', 'Adam Smith'],
    pillars: ['Cognitive Revolution myths', 'Agricultural grain trap', 'Money, empire & universal trust', 'Scientific Revolution ignorance'],
    canonicalCases: ['Code of Hammurabi social hierarchy', 'Sumero-Akkadian clay tax tablets', 'Joint-stock maritime expeditions', 'Industrial energy transition'],
  },
  'atomic habits': {
    coreThesis: 'Demonstrates how tiny 1% system adjustments and identity shifts compound into enduring behavior change.',
    keyFigures: ['James Clear', 'BJ Fogg'],
    pillars: ['Four Laws of Behavior Change', 'Identity-based habit votes', 'Environment friction design', 'Habit stacking & tracking'],
    canonicalCases: ['British Cycling marginal gains overhaul', 'Two-minute rule entry threshold', 'Visual paper-clip habit scorecard', 'Never miss twice recovery rule'],
  },
  'meditations': {
    coreThesis: 'Captures private Stoic self-reminders on duty, impermanence, rational composure, and cosmopolitan kinship.',
    keyFigures: ['Marcus Aurelius', 'Epictetus', 'Rusticus'],
    pillars: ['Obstacle becomes the way', 'View from above perspective', 'Mortal impermanence awareness', 'Common civic good'],
    canonicalCases: ['Morning preparation for ungrateful encounters', 'Inner citadel retreat during Danube campaigns', 'Separating impression from value judgment', 'Shortness of cosmic time reflection'],
  },
  "gray's anatomy": {
    coreThesis: 'Maps human anatomical layers—osteology, neurovasculature, and viscera—directly to surgical and clinical landmarks.',
    keyFigures: ['Henry Gray', 'Henry Vandyke Carter'],
    pillars: ['Anatomical planes & fascial compartments', 'Brachial & sacral nerve plexuses', 'Arterial anastomotic arcades', 'Autonomic visceral innervation'],
    canonicalCases: ['Carpal tunnel median nerve compression', 'Circle of Willis collateral perfusion', 'Inguinal canal surgical planes', 'Coronary dominance and watershed zones'],
  },
  'the wealth of nations': {
    coreThesis: 'Establishes division of labor, specialization, and decentralized price signals as engines of material prosperity.',
    keyFigures: ['Adam Smith', 'David Hume'],
    pillars: ['Pin-factory specialization', 'Extent of market limits', 'Natural vs. market price', 'Public infrastructure duties'],
    canonicalCases: ['Ten-worker pin workshop productivity jump', 'Water-carriage trade cost advantage', 'Navigation Acts strategic trade exception', 'Paper credit discipline in Scottish banking'],
  },
  'leaves of grass': {
    coreThesis: 'Celebrates democratic individuality, physical vitality, and cosmic unity through sweeping free-verse cadences.',
    keyFigures: ['Walt Whitman', 'Ralph Waldo Emerson'],
    pillars: ['Anaphora & cataloging rhythm', 'Body and soul equality', 'Civil War hospital elegies', 'Open-road camaraderie'],
    canonicalCases: ['Song of Myself blade-of-grass meditation', 'Crossing Brooklyn Ferry crowd across time', 'When Lilacs Last in the Dooryard Bloom’d', 'Out of the Cradle mockingbird aria'],
  },
  'prisoners of geography': {
    coreThesis: 'Reveals how mountain barriers, warm-water ports, and river basins constrain modern geopolitics.',
    keyFigures: ['Tim Marshall', 'Halford Mackinder'],
    pillars: ['North European Plain invasion corridor', 'Eurasian heartland bottlenecks', 'Arctic ice-melt sea lanes', 'Himalayan watershed rivalry'],
    canonicalCases: ['Russia’s perennial quest for warm-water access', 'Mississippi navigable basin economic unity', 'Tibetan Plateau headwaters across Asia', 'Strait of Hormuz energy chokepoint'],
  },
};

function computeTitleHash(book: Book): number {
  return (book.id + book.title).split('').reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 1), 0);
}

function deriveDossier(book: Book, ch: ChapterItem): BookDossier {
  const exact = BOOK_DOSSIERS[book.title.trim().toLowerCase()];
  if (exact) return exact;

  const cleanTitle = book.title.replace(/, Vol\. \d+$/i, '');
  const titleWords = cleanTitle
    .replace(/[:,'’!?]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !['with', 'from', 'that', 'this', 'into', 'guide', 'book', 'principles', 'modern'].includes(w.toLowerCase()));
  const focusKeyword = titleWords[0] || book.rackName;
  const secondKeyword = titleWords[1] || cleanTitle;

  return {
    coreThesis: `${cleanTitle} by ${book.author} investigates ${ch.subtitle.toLowerCase()} within ${book.rackName}, connecting ${focusKeyword.toLowerCase()} theory directly to verified application.`,
    keyFigures: [book.author, `${cleanTitle} Scholarly Tradition`, `${book.rackName} Practitioner Circle`],
    pillars: [
      `${focusKeyword} structural foundations`,
      `${secondKeyword} boundary cases`,
      `${ch.title.replace(/^Ch\.\s*\d+:\s*/i, '')} methodology`,
      `Empirical verification in ${book.rackName}`,
    ],
    canonicalCases: [
      `Core demonstration in ${cleanTitle} linking ${focusKeyword.toLowerCase()} to observable outcomes`,
      `Comparative contrast within ${ch.title}`,
      `Edge-case stress test cited by ${book.author}`,
      `Synthesis bridging ${book.rackName} principles to field execution`,
    ],
  };
}

// =====================================================================
// ZERO-REPEAT STEM / MATH / ENGINEERING / MEDICINE WORKED DATA GENERATORS
// =====================================================================

const MATH_THEOREMS = [
  { name: 'Euler’s Complex Identity', eq: 'e^(iθ) = cos(θ) + i·sin(θ)', note: 'Unifies rotation in the complex plane with exponential differential operators.' },
  { name: 'Taylor Remainder Approximation', eq: 'f(x) = Σ [f⁽ⁿ⁾(a)/n!] (x−a)ⁿ + R_N(x)', note: 'Controls polynomial truncation error strictly via higher-order derivative bounds.' },
  { name: 'Generalized Stokes’ Theorem', eq: '∫_∂Ω ω = ∫_Ω dω', note: 'Equates boundary circulation/flux with interior exterior differentiation.' },
  { name: 'Fourier Spectral Pair', eq: 'F(ω) = ∫ f(t)e^(−iωt) dt', note: 'Projects arbitrary L² signals onto mutually orthogonal complex sinusoids.' },
  { name: 'Eigenvalue Characteristic Polynomial', eq: 'det(A − λI) = 0  ⇒  Av = λv', note: 'Reveals invariant scaling directions and matrix diagonalizability.' },
  { name: 'Cauchy–Riemann Holomorphicity', eq: '∂u/∂x = ∂v/∂y,  ∂u/∂y = −∂v/∂x', note: 'Guarantees path-independent contour integration inside simply connected regions.' },
  { name: 'Bayes Posterior Update', eq: 'P(H|E) = P(E|H)P(H) / P(E)', note: 'Reweights competing hypotheses proportionally to observed likelihood ratios.' },
  { name: 'Gauss Divergence Flux Law', eq: '∭_V (∇·F) dV = ∬_∂V (F·n) dS', note: 'Measures net source density inside a closed surface through boundary flux.' },
  { name: 'Laplace Derivative Operator', eq: 'L{f′(t)} = sF(s) − f(0)', note: 'Maps linear differential equations directly into rational algebraic poles.' },
  { name: 'Lagrange Multiplier Optimality', eq: '∇f(x) = λ ∇g(x),  g(x) = c', note: 'Identifies constrained extrema where objective and constraint gradients become collinear.' },
  { name: 'Parseval Energy Conservation', eq: '∫ |f(t)|² dt = (1/2π) ∫ |F(ω)|² dω', note: 'Preserves Euclidean norm under unitary orthogonal transforms.' },
  { name: 'Cayley–Hamilton Annihilation', eq: 'p(λ) = det(λI−A)  ⇒  p(A) = 0', note: 'Reduces arbitrary matrix powers A^k into combinations of lower-degree terms.' },
  { name: 'Jensen Convexity Bound', eq: 'φ(E[X]) ≤ E[φ(X)]', note: 'Underpins information entropy non-negativity and risk-aversion bounds.' },
  { name: 'Gram–Schmidt Orthonormalization', eq: 'e_k = u_k / ‖u_k‖,  u_k = v_k − Σ⟨v_k,e_j⟩e_j', note: 'Constructs stable orthogonal bases from independent vectors.' },
  { name: 'Noether Symmetry Conservation', eq: 'δS = 0  ⇒  dQ/dt = 0', note: 'Links every continuous action invariance directly to a conserved charge.' },
  { name: 'Banach Contraction Fixed-Point', eq: 'd(T(x), T(y)) ≤ k·d(x,y), k < 1', note: 'Guarantees geometric convergence to a unique stationary solution.' },
  { name: 'Cauchy–Schwarz Inner Product', eq: '|⟨u, v⟩| ≤ ‖u‖ · ‖v‖', note: 'Defines angle cosine and triangle inequality in general Hilbert spaces.' },
  { name: 'Green’s Planar Circulation', eq: '∮_C (P dx + Q dy) = ∬_D (∂Q/∂x − ∂P/∂y) dA', note: 'Connects macroscopic path work around a loop to microscopic curl density.' },
  { name: 'Poisson Limit Law', eq: 'P(X=k) = (λ^k e^−λ) / k!', note: 'Models rare independent arrivals when n → ∞ with np = λ fixed.' },
  { name: 'Rouché’s Zero-Counting Theorem', eq: '|f(z) − g(z)| < |f(z)| on ∂Ω', note: 'Preserves total holomorphic root count under bounded analytic perturbations.' },
  { name: 'Singular Value Decomposition', eq: 'A = U Σ Vᵀ', note: 'Factors any rectangular matrix into orthogonal rotations and positive principal scalings.' },
  { name: 'Hölder Dual Norm Inequality', eq: '‖fg‖₁ ≤ ‖f‖_p ‖g‖_q,  1/p + 1/q = 1', note: 'Generalizes inner-product bounds across conjugate Lebesgue function spaces.' },
  { name: 'Picard–Lindelöf ODE Uniqueness', eq: 'y′ = f(t,y),  |f(t,y₁)−f(t,y₂)| ≤ L|y₁−y₂|', note: 'Ensures local existence and uniqueness under Lipschitz continuity.' },
  { name: 'Shannon Differential Entropy', eq: 'H(X) = −∫ p(x) log₂ p(x) dx', note: 'Quantifies irreducible statistical surprise and channel capacity bounds.' },
];

function buildMathWorkedCase(pageNum: number, hash: number): { title: string; body: string; result: string } {
  const kind = (pageNum + hash) % 5;
  const a = 2 + ((pageNum * 3 + hash) % 7);
  const b = 1 + ((pageNum * 5 + hash) % 6);
  const c = 1 + ((pageNum * 7 + hash) % 5);
  const x0 = 1 + (pageNum % 4);

  if (kind === 0) {
    // Polynomial derivative & tangent line
    const val = a * x0 * x0 + b * x0 - c;
    const slope = 2 * a * x0 + b;
    return {
      title: `Worked Tangent & Slope Case #${pageNum}`,
      body: `Given f(x) = ${a}x² + ${b}x − ${c}, differentiate term-by-term to obtain f′(x) = ${2 * a}x + ${b}, and evaluate at x₀ = ${x0}.`,
      result: `f(${x0}) = ${val},   f′(${x0}) = ${slope},   Tangent: y = ${slope}(x − ${x0}) + ${val}`,
    };
  }
  if (kind === 1) {
    // 2x2 Matrix trace, determinant & characteristic equation
    const d = a + 2;
    const det = a * d - b * c;
    const tr = a + d;
    return {
      title: `Matrix Spectral Case #${pageNum}`,
      body: `Consider A = [[${a}, ${b}], [${c}, ${d}]]. Compute trace tr(A) = a₁₁ + a₂₂ and determinant det(A) = a₁₁a₂₂ − a₁₂a₂₁.`,
      result: `tr(A) = ${tr},   det(A) = ${det},   Char. Eq: λ² − ${tr}λ + ${det} = 0`,
    };
  }
  if (kind === 2) {
    // Definite polynomial integral
    const upper = x0 + 1;
    // Integrate (3*a*x^2 + 2*b*x) from 0 to upper => a*upper^3 + b*upper^2
    const integralVal = a * upper * upper * upper + b * upper * upper;
    return {
      title: `Definite Integral Evaluation #${pageNum}`,
      body: `Evaluate ∫₀^${upper} (${3 * a}x² + ${2 * b}x) dx using the antiderivative F(x) = ${a}x³ + ${b}x².`,
      result: `F(${upper}) − F(0) = ${a}(${upper}³) + ${b}(${upper}²) = ${integralVal}`,
    };
  }
  if (kind === 3) {
    // Geometric / convergence series ratio
    const rNum = 1 + (pageNum % 3);
    const rDen = rNum + 2 + (hash % 3);
    const sumNum = a * rDen;
    const sumDen = rDen - rNum;
    return {
      title: `Convergent Infinite Series #${pageNum}`,
      body: `Sum S = Σ_(k=0 to ∞) ${a}·(${rNum}/${rDen})^k. Since |r| = ${rNum}/${rDen} < 1, apply S = a₀ / (1 − r).`,
      result: `Exact Sum S = ${sumNum}/${sumDen} ≈ ${(sumNum / sumDen).toFixed(3)}`,
    };
  }
  // Conditional probability / Bayes numerical check
  const pH = 20 + ((pageNum * 7) % 35); // %
  const pEGivenH = 70 + ((pageNum * 3) % 25); // %
  const pEGivenNotH = 10 + ((pageNum * 5) % 20); // %
  const num = pH * pEGivenH;
  const den = num + (100 - pH) * pEGivenNotH;
  const post = ((num / den) * 100).toFixed(1);
  return {
    title: `Bayesian Inference Check #${pageNum}`,
    body: `Prior P(H) = ${pH}%, likelihood P(E|H) = ${pEGivenH}%, false-positive P(E|¬H) = ${pEGivenNotH}%. Apply P(H|E) = P(E|H)P(H) / P(E).`,
    result: `Posterior P(H|E) = ${post}%   (Lift over prior: ${(Number(post) / pH).toFixed(2)}×)`,
  };
}

function buildStemRackCase(rackId: string, pageNum: number, hash: number): { label: string; title: string; body: string; result: string } {
  const n = 2 + ((pageNum * 3 + hash) % 11);
  const k = 1 + ((pageNum * 5 + hash) % 8);
  const m = 10 + ((pageNum * 7 + hash) % 40);

  switch (rackId) {
    case 'cs': {
      const logN = Math.log2(m * 16).toFixed(1);
      return {
        label: `Algorithm & System Trace · Page ${pageNum}`,
        title: `Complexity & Memory Scaling Case #${pageNum}`,
        body: `For input size N = ${m * 16} items with branching factor b = ${Math.min(4, 2 + (k % 3))} and block overhead ${n} ms, compare balanced tree search O(log₂ N) vs linear scan O(N).`,
        result: `Comparisons: ~${Math.ceil(Number(logN))} (Tree) vs ${m * 16} (Linear) — Speedup ≈ ${Math.round((m * 16) / Math.max(1, Number(logN)))}×`,
      };
    }
    case 'mechanical': {
      const tHot = 500 + m * 10;
      const tCold = 280 + n * 4;
      const carnot = ((1 - tCold / tHot) * 100).toFixed(1);
      return {
        label: `Thermo-Mechanical Benchmark · Page ${pageNum}`,
        title: `Cycle & Stress Audit #${pageNum}`,
        body: `Operating between thermal reservoirs T_H = ${tHot} K and T_C = ${tCold} K with shaft torque T = ${k * 45} N·m, determine ideal Carnot efficiency limit.`,
        result: `η_Carnot = 1 − (${tCold}/${tHot}) = ${carnot}%  |  Max reversible work fraction`,
      };
    }
    case 'electrical': {
      const v = 12 * n;
      const r = 4 + k;
      const pf = (0.75 + ((pageNum % 20) * 0.01)).toFixed(2);
      const current = (v / r).toFixed(2);
      const pReal = (v * Number(current) * Number(pf)).toFixed(1);
      return {
        label: `Power & Circuit Calculation · Page ${pageNum}`,
        title: `Steady-State Load Check #${pageNum}`,
        body: `Source RMS V = ${v} V drives an impedance Z = ${r} Ω at power factor cos(φ) = ${pf}. Compute line current and real power.`,
        result: `I = ${current} A,   Real Power P = ${pReal} W`,
      };
    }
    case 'electronics': {
      const vdd = 1.0 + (pageNum % 4) * 0.2;
      const fClk = 100 + m * 25; // MHz
      const capPf = 12 + k * 3;
      const dynMw = (0.5 * capPf * 1e-12 * vdd * vdd * fClk * 1e6 * 1e3).toFixed(2);
      return {
        label: `Silicon & Signal Metric · Page ${pageNum}`,
        title: `CMOS Dynamic Power Budget #${pageNum}`,
        body: `Gate cluster switches at activity α = 0.5, load C_L = ${capPf} pF, supply V_DD = ${vdd.toFixed(1)} V, clock f = ${fClk} MHz.`,
        result: `P_dyn = α·C_L·V_DD²·f = ${dynMw} mW  (Nyquist min sample ≥ ${2 * fClk} MS/s)`,
      };
    }
    case 'civil': {
      const loadKn = 10 + k * 4;
      const spanM = 4 + (n % 7);
      const maxMoment = ((loadKn * spanM * spanM) / 8).toFixed(1);
      return {
        label: `Structural Load Check · Page ${pageNum}`,
        title: `Simply Supported Span #${pageNum}`,
        body: `Uniformly distributed design load w = ${loadKn} kN/m over clear span L = ${spanM} m. Compute midspan bending moment M_max = wL²/8.`,
        result: `M_max = ${maxMoment} kN·m,   End Shear V_max = ${((loadKn * spanM) / 2).toFixed(1)} kN`,
      };
    }
    case 'medicine': {
      const hr = 62 + (pageNum % 30);
      const sv = 65 + (k * 3);
      const coLMin = ((hr * sv) / 1000).toFixed(2);
      const sbp = 110 + (pageNum % 25);
      const dbp = 70 + (k % 15);
      const map = (dbp + (sbp - dbp) / 3).toFixed(0);
      return {
        label: `Clinical Physiology Profile · Page ${pageNum}`,
        title: `Hemodynamic Case #${pageNum}`,
        body: `Patient vitals: HR = ${hr} bpm, Stroke Volume = ${sv} mL, BP = ${sbp}/${dbp} mmHg. Calculate Cardiac Output and Mean Arterial Pressure.`,
        result: `CO = ${coLMin} L/min,   MAP = ${map} mmHg`,
      };
    }
    case 'astronomy': {
      const aAu = (0.5 + ((pageNum + k) % 18) * 0.4).toFixed(1);
      const periodYr = Math.pow(Number(aAu), 1.5).toFixed(2);
      return {
        label: `Orbital Mechanics Case · Page ${pageNum}`,
        title: `Keplerian Semi-Major Orbit #${pageNum}`,
        body: `A body orbits a solar-mass star with semi-major axis a = ${aAu} AU. Apply Kepler’s Third Law T² = a³.`,
        result: `Orbital Period T = ${periodYr} Earth years`,
      };
    }
    case 'science': {
      const freqThz = 400 + ((pageNum * 17) % 350);
      const wavelengthNm = Math.round(300000 / freqThz);
      const ev = (freqThz * 0.004136).toFixed(2);
      return {
        label: `Physical Measurement · Page ${pageNum}`,
        title: `Spectral Photon Audit #${pageNum}`,
        body: `Measured radiation frequency ν = ${freqThz} THz (c ≈ 3×10⁸ m/s). Convert to wavelength λ = c/ν and photon energy E = hν.`,
        result: `λ ≈ ${wavelengthNm} nm,   Photon Energy E ≈ ${ev} eV`,
      };
    }
    case 'economics': {
      const cf = 100 + m * 10;
      const ratePct = 5 + (k % 6);
      const years = 2 + (n % 5);
      const pv = (cf / Math.pow(1 + ratePct / 100, years)).toFixed(2);
      return {
        label: `Valuation & Marginal Case · Page ${pageNum}`,
        title: `Discounted Cash Flow #${pageNum}`,
        body: `Expected cash flow CF = $${cf} arriving in t = ${years} years discounted at r = ${ratePct}% annual cost of capital.`,
        result: `Present Value PV = $${pv}  (Compound factor ${(1 / Math.pow(1 + ratePct / 100, years)).toFixed(3)})`,
      };
    }
    default: {
      const gain = (12 + ((pageNum * 7 + hash) % 38)).toFixed(0);
      return {
        label: `Applied Archive Case · Page ${pageNum}`,
        title: `Analytical Checkpoint #${pageNum}`,
        body: `Comparative trial #${pageNum} evaluates a ${gain}% variance shift across controlled parameters in this section’s primary framework.`,
        result: `Validated benchmark Δ = +${gain}% under boundary audit #${pageNum}`,
      };
    }
  }
}

// =====================================================================
// EXPANDED HUMANITIES / GENERAL DISCIPLINE LENSES (ZERO REPEAT PAIRING)
// =====================================================================

const ANALYTICAL_LENSES = [
  'Primary Source Evidence',
  'Structural Cause & Mechanism',
  'Historical Turning Point',
  'Counter-Argument & Limitation',
  'Cross-Chapter Synthesis',
  'Practical Execution Protocol',
  'Ethical & Human Stakes',
  'Scale & Boundary Behavior',
  'Visual & Spatial Framing',
  'Language, Rhetoric & Voice',
  'Institutional & Environmental Context',
  'Long-Term Legacy & Critique',
  'Pattern Recognition & Invariance',
];

const DISCIPLINE_FRAMEWORKS: Record<string, string[]> = {
  science: [
    'Conservation under continuous symmetry (Noether)',
    'Thermodynamic entropy & irreversibility (ΔS ≥ 0)',
    'Wave-particle interference & quantized energy states',
    'Experimental signal-to-noise scaling (SNR ∝ √N)',
    'Differential reproductive fitness in shifting habitats',
    'Electromagnetic field coupling & speed-of-light causality',
    'Nonlinear feedback & emergent critical thresholds',
    'Falsifiable hypothesis testing & calibration controls',
    'Molecular chirality & enzymatic catalysis pathways',
    'Radiometric & stratigraphic deep-time calibration',
    'Relativistic time dilation & spacetime curvature',
    'Ecological trophic cascades & carbon-cycle balance',
    'Cellular bioenergetics & proton-motive ATP synthesis',
    'Statistical mechanics bridging microstates to pressure',
    'Instrumental resolution limits & systematic error reduction',
    'Cross-disciplinary unification of physical constants',
    'Symbiotic co-evolution across microbial & host lineages',
  ],
  cs: [
    'Asymptotic worst-case vs. amortized bounds',
    'Cache locality & B-tree vs. LSM-tree write amplification',
    'Consensus protocols under network partitions (CAP)',
    'Type soundness: progress & preservation invariants',
    'Lock-free atomic primitives & memory-ordering barriers',
    'Dynamic programming optimal substructure & memoization',
    'Relational normalization vs. distributed denormalization',
    'Virtual memory paging & TLB miss minimization',
    'Public-key cryptographic integrity & zero-knowledge proofs',
    'Compiler SSA optimization & register allocation',
    'Backpressure & windowing in fault-tolerant streams',
    'Gradient descent conditioning & representation learning',
    'Automated property-based testing & invariant fuzzing',
    'Domain boundary isolation & hexagonal decoupling',
    'Congestion control feedback loops in packet networks',
    'Amdahl’s law & parallel tail-latency mitigation',
    'Deterministic state-machine replication & snapshotting',
  ],
  mechanical: [
    'Free-body equilibrium & indeterminate support reactions',
    'Shear force, bending moment & Mohr’s principal stress',
    'Second-law exergy destruction in thermal cycles',
    'Laminar vs. turbulent boundary-layer transition (Re)',
    'Convective Nusselt scaling & heat-exchanger effectiveness',
    'Gear train velocity ratios & epicyclic torque balance',
    'S-N fatigue endurance & Goodman mean-stress margins',
    'Modal resonance avoidance & viscous damping ratios',
    'Compressible choked nozzle flow & normal shock waves',
    'Finite-element mesh refinement & boundary stiffness',
    'Kinematic linkage synthesis & four-bar Grashof criteria',
    'Elastic-plastic yield surfaces (Von Mises vs. Tresca)',
    'Tribological lubrication regimes & wear minimization',
    'Vapor-compression refrigeration subcooling efficiency',
    'CNC toolpath tolerances & surface-finish metrology',
    'PID actuator bandwidth & robotic inverse kinematics',
    'Fracture toughness & critical crack-tip stress intensity',
  ],
  electrical: [
    'Thévenin & Norton equivalent source reduction',
    'Three-phase balanced power & reactive compensation',
    'Faraday magnetic flux linkage & core hysteresis loss',
    'Synchronous vs. induction rotor slip torque curves',
    'PWM buck/boost switching harmonics & duty control',
    'Bode phase-margin & Nyquist encirclement stability',
    'Symmetrical components for unbalanced line faults',
    'Distance & differential protection relay coordination',
    'HVDC converter stations & reactive power filtering',
    'Grid-forming inverter synthetic inertia & frequency droop',
    'High-voltage dielectric breakdown & corona mitigation',
    'Eigenvalue state-space pole placement & observability',
    'Power quality harmonic distortion (THD) limits',
    'Transformer tap-changer voltage regulation',
    'Transient stability & equal-area swing criterion',
    'Microgrid islanding & battery state-of-charge dispatch',
    'Transmission line surge-impedance loading optimization',
  ],
  electronics: [
    'PN-junction depletion width & Shockley diode equation',
    'MOSFET pinch-off saturation & channel-length modulation',
    'Differential pair common-mode rejection ratio (CMRR)',
    'Negative feedback loop gain & gain-bandwidth product',
    'Miller compensation & dominant-pole stability margin',
    'Nyquist sampling bounds & anti-aliasing filter order',
    'Z-domain pole-zero placement in IIR/FIR digital filters',
    'Setup, hold & clock-skew budgets in synchronous RTL',
    'CMOS static noise margin & subthreshold leakage',
    'Transmission-line reflection coefficient & Smith chart',
    'Low-noise amplifier noise figure & Friis cascade law',
    'DMA ring buffers & deterministic RTOS interrupt latency',
    'Delta-sigma oversampling & quantization noise shaping',
    'PLL phase-detector jitter & loop-filter damping',
    'Error-correcting Hamming & LDPC channel coding',
    'ASIC static timing closure across PVT corners',
    'Antenna radiation pattern, gain & link-budget margin',
  ],
  civil: [
    'Influence lines for rolling highway bridge loads',
    'Virtual work & Castigliano elastic deflection integrals',
    'Reinforced concrete ductile under-reinforced yield checks',
    'Steel column Euler-buckling & slenderness ratios',
    'Terzaghi effective stress & clay consolidation timing',
    'Mohr-Coulomb shear strength & slope stability factor',
    'Deep pile end-bearing vs. skin-friction capacity',
    'Open-channel Manning flow & hydraulic jump energy loss',
    'Unit hydrograph flood routing & detention basins',
    'Seismic base-shear response spectra & base isolation',
    'Prestressed tendon eccentricity & loss allowances',
    'Highway horizontal superelevation & sight-distance curves',
    'Biochemical oxygen demand & secondary wastewater clarification',
    'Total-station traverse closure & datum benchmark accuracy',
    'Critical-path scheduling & resource leveling float',
    'Concrete water-cement ratio & durability cover standards',
    'Arch dam hydrostatic thrust & uplift pressure relief',
  ],
  fiction: [
    'Focalization & unreliable perceptual bias in narration',
    'External plot obstacle mirroring internal moral fracture',
    'Dialogue subtext where silence outweighs spoken confession',
    'Setting as psychological pressure rather than passive backdrop',
    'Foil characters illuminating unchosen life trajectories',
    'Midpoint reversal converting reaction into active quest',
    'Symbolic motif recurrence transforming meaning by climax',
    'Temporal pacing: compression vs. dilated crisis scenes',
    'Moral ambiguity avoiding simplistic hero-villain binaries',
    'Memory, exile, and fractured generational inheritance',
    'Bureaucratic or social conformity vs. private conscience',
    'Irony between dramatic knowledge and character illusion',
    'Earned sacrifice resolving the story’s opening question',
    'Sensory texture anchoring fantastical or distant worlds',
    'Chorus and community perspective framing individual fate',
    'Structural parallels between prologue and closing image',
    'Voice cadence reflecting social class, grief, or resolve',
  ],
  history: [
    'Triangulating official decrees against private diaries',
    'Maritime & riverine trade corridors shaping early empires',
    'Fiscal debt crises precipitating constitutional upheaval',
    'Printing & literacy networks accelerating ideological spread',
    'Diplomatic miscalculation & alliance mobilization traps',
    'Agrarian tax systems & peasant survival margins',
    'Colonial extraction patterns & post-independence institutions',
    'Technological logistics in decisive military campaigns',
    'Urban public-health & sanitation revolutions',
    'Competing historiographical schools re-reading primary archives',
    'Frontier borderlands where empires negotiated hybrid law',
    'Monetary debasement, inflation & merchant banking houses',
    'Eyewitness testimony vs. retrospective memoir bias',
    'Legal codification balancing sovereign authority & rights',
    'Demographic shocks & labor-bargaining shifts after plagues',
    'Energy transitions from wood and water to coal and oil',
    'Civic memory, monuments, and contested national narratives',
  ],
  growth: [
    'Cue-Craving-Response-Reward environment redesign',
    'Deep Work blocks guarding attention against context residue',
    'System 1 fast heuristics vs. System 2 base-rate calibration',
    'Deliberate practice targeting edge-of-ability deficits',
    'Identity-first votes outlasting outcome-only motivation',
    'Essentialist pruning of low-leverage obligations',
    'Pre-mortem inversion identifying silent failure modes early',
    'Spaced retrieval & interleaving over passive rereading',
    'Flow state balance between skill mastery and task challenge',
    'Compounding asymmetric patience across multi-year horizons',
    'Fixed vs. growth mindset framing after public setbacks',
    'Stoic control separation reducing wasted emotional friction',
    'Tiny two-minute entry rituals defeating procrastination',
    'Weekly review loops adjusting habits against real telemetry',
    'Psychological safety & candid peer feedback cadence',
    'Digital minimalism reclaiming unscheduled reflective thought',
    'Range & cross-domain analogy in complex problem solving',
  ],
  philosophy: [
    'Socratic elenchus exposing hidden contradictions in definitions',
    'Aristotelian golden mean & habituated practical wisdom',
    'Stoic prohairesis separating judgment from external events',
    'Kantian universalizability & treating persons never merely as means',
    'Utilitarian felicific calculus vs. inviolable individual rights',
    'Social contract legitimacy from Hobbes through Rawls',
    'Veil of ignorance impartiality in distributive justice',
    'Phenomenological intentionality & lived consciousness',
    'Existential freedom & bad-faith evasion of responsibility',
    'Epistemic skepticism & regress of justification',
    'Logical atomism & limits of meaningful propositions',
    'Wu-wei effortless alignment with natural flow',
    'Dharma, duty & action detached from anxious fruit',
    'Foucault’s power-knowledge disciplinary institutions',
    'Absurdism: lucid defiance amid cosmic silence',
    'Spinozist monism & rational understanding of necessity',
    'Virtue ethics vs. deontology in tragic moral dilemmas',
  ],
  medicine: [
    'Anatomical plane & fascial compartment pressure risks',
    'Frank-Starling preload curve & cardiac output coupling',
    'Alveolar-arterial oxygen gradient & V/Q mismatch',
    'Renal nephron clearance & acid-base compensation loops',
    'Nernst resting membrane & action-potential propagation',
    'Innate cytokine cascade vs. adaptive clonal immunity',
    'First-order clearance half-life & steady-state dosing',
    'Competitive vs. non-competitive receptor antagonism',
    'Upper vs. lower motor neuron clinical localization signs',
    'Bedside Bayesian sensitivity, specificity & likelihood ratios',
    'Ischemic penumbra timing & collateral vascular arcades',
    'Microbial virulence factors & antimicrobial stewardship',
    'Embryonic neural-crest migration & congenital defects',
    'Surgical safety checklists & human-factors error proofing',
    'Endocrine negative-feedback pituitary axes',
    'End-of-life goals-of-care communication & palliative craft',
    'Metabolic glycolysis, TCA & oxidative ATP coupling',
  ],
  arts: [
    'Figure-ground tension organizing solid mass and negative void',
    'Relative luminance & simultaneous color contrast',
    'Modular typographic scale & baseline grid discipline',
    'Architectural threshold compression & sunlit release',
    'Sequential panel closure & visual reading tempo',
    'Golden-section proportion & harmonic structural bays',
    'One-, two-, and three-point spatial perspective lines',
    'Tactile materiality: stone patina, timber grain & paper tooth',
    'Affordances, signifiers & human-centered usability',
    'Chiaroscuro directional lighting modeling volume',
    'Exhibition curatorial pacing across rooms & sightlines',
    'Gestalt proximity, similarity & visual hierarchy',
    'Warm-cool bounce light in observational painting',
    'Structural ornament vs. honest tectonic expression',
    'Camera lens focal compression & visual storytelling',
    'Iterative sketchbook thumbnailing & critique synthesis',
    'Public plaza human scale & vernacular pattern languages',
  ],
  astronomy: [
    'Kepler’s area law & inverse-square orbital dynamics',
    'Blackbody Wien’s peak & Stefan-Boltzmann stellar luminosity',
    'H-R main-sequence hydrogen fusion & hydrostatic balance',
    'Supernova core collapse & neutron-degenerate pressure',
    'Schwarzschild radius, frame dragging & accretion jets',
    'Gravitational-wave chirp strain from inspiraling binaries',
    'Hubble-Lemaître cosmological redshift & dark energy',
    'Cosmic Microwave Background acoustic anisotropy peaks',
    'Exoplanet transit photometry & radial-velocity wobble',
    'Tsiolkovsky delta-v staging & cryogenic propellant impulse',
    'Planetary ring resonances & tidal-heating ice oceans',
    'Interferometric baseline resolution across radio arrays',
    'Galactic flat rotation curves & dark-matter halo profiles',
    'Big Bang nucleosynthesis deuterium-to-helium ratios',
    'Lagrange halo orbits for deep-space infrared observatories',
    'Astrobiological habitable zones & biosignature spectra',
    'Precision astrometry & parsec trigonometric parallax',
  ],
  economics: [
    'Division of labor & specialization scaled by market extent',
    'Marginal utility & diminishing returns at the margin',
    'Price elasticity of supply and demand under tax incidence',
    'Comparative advantage via lowest opportunity cost',
    'Nash strategic equilibrium & credible commitment games',
    'Information asymmetry, adverse selection & signaling',
    'Present-value discounting & margin-of-safety valuation',
    'Central-bank liquidity & Minsky financial fragility cycles',
    'Inclusive political institutions vs. extractive elites',
    'Behavioral loss aversion, framing & default-choice architecture',
    'Randomized controlled trials isolating poverty interventions',
    'Black-Swan fat tails & antifragile convexity under volatility',
    'Pigouvian externality pricing & commons stewardship',
    'Capital-return r vs. growth g inequality dynamics',
    'Index diversification vs. behavioral market timing drag',
    'Global trade balances, exchange rates & currency crises',
    'Moral hazard & systemic leverage before credit panics',
  ],
  rnd: [
    'Pasteur’s Quadrant balancing fundamental science & utility',
    'Dual-phase loonshot governance shielding early prototypes',
    'Factorial Design of Experiments isolating interaction effects',
    'Cycle-time compression from bench hypothesis to field test',
    'S-curve technological maturity & architectural disruption',
    'Autonomous small-team topology & crisp API boundaries',
    'Yield & Six-Sigma tolerance design before factory ramp',
    'Open-source & shared-standard ecosystem compounding',
    'Lead-user observation uncovering unarticulated pain points',
    'Root-cause five-whys telemetry vs. vanity KPI dashboards',
    'Cross-pollination across adjacent scientific labs',
    'Early customer-discovery falsification sprints',
    'Platform modularity decoupling core R&D from variants',
    'Serendipitous anomaly logging during disciplined trials',
    'Patent portfolio strategy vs. defensive open publication',
    'Hardware-in-the-loop reliability burn-in testing',
    'Post-launch learning loops & continuous refactoring',
  ],
  publications: [
    'Subject-actor alignment & concrete active verb syntax',
    'Opening tension framing a clear scholarly research gap',
    'High data-ink small multiples replacing chartjunk',
    'IMRaD argument progression from claim to bounded limit',
    'Primary-source citation verification & archival traceability',
    'Typography scale, measure (55–70 chars) & grid harmony',
    'Peer-review response matrix mapping evidence to critiques',
    'Eliminating nominalizations & cluttered passive hedges',
    'Structural signposting connecting paragraphs coherently',
    'Cross-checking figure captions, table units & equations',
    'Copyediting punctuation consistency & house style rules',
    'Distinguishing correlational evidence from causal claims',
    'Open-access preprint metadata, DOIs & reproducibility notes',
    'Abstract precision summarizing question, method & finding',
    'Book design margins, folio heads & tactile readability',
    'Audience calibration between specialist and broad readers',
    'Final pre-press proof audit of index & bibliographic entries',
  ],
};

// =====================================================================
// EXPANDED POETRY & GEOGRAPHY BANKS (36+ CANTOS × 17 LENSES, 32+ REGIONS)
// =====================================================================

const POETRY_STAGES = [
  { form: 'Pastoral Quatrain', meter: 'Iambic Pentameter · ABAB', lines: ['Through sunlit leaves the quiet river bends,', 'Where memory and morning light align;', 'Each turned page a whispered song extends,', 'And binds the fleeting hour to a line.'] },
  { form: 'Epic Invocation', meter: 'Heroic Couplets · AABB', lines: ['Across dark seas where storm-lit beacons burn,', 'The wanderer keeps faith with home’s return;', 'No tide can drown the vow carved in the oar,', 'While constellations guide the distant shore.'] },
  { form: 'Lyric Nocturne', meter: 'Ballad Meter · ABCB', lines: ['A silver lantern swings beneath the eaves,', 'While rain writes silver script upon the stone;', 'Time gathers silence in the fallen leaves,', 'And leaves the waking heart to sing alone.'] },
  { form: 'Classical Ghazal', meter: 'Quantitative Radif Refrain', lines: ['Inside the earthen cup a mirror gleams with light,', 'Who seeks the garden first must learn the quiet night;', 'Ask not how far the road stretches beyond the ridge—', 'Each step taken in truth becomes a bridge of light.'] },
  { form: 'Haiku Triptych', meter: '5–7–5 Moraic Sequence', lines: ['Cold dew on pine bark—', 'A bell rings across the mist,', 'Still water remembers.'] },
  { form: 'Petrarchan Volta', meter: 'Italian Sestet · CDE CDE', lines: ['Though winter seals the orchard in its frost,', 'Deep roots converse beneath the frozen clay;', 'No seed of patient spring was ever lost,', 'Nor silenced by the shortness of the day.'] },
  { form: 'Free Verse Sketch', meter: 'Cadenced Breath Line', lines: ['Between one breath and the next,', 'The harbor cranes turn slowly against copper clouds,', 'And someone folds a letter twice—', 'Keeping the ink warm inside a coat pocket.'] },
  { form: 'Ceremonial Ode', meter: 'Irregular Stanzaic Ode', lines: ['Rise, amber herald of the waking spire!', 'Unlace the shadow from the marble stair;', 'Pour gold across the rooftops, and inspire', 'The sleeping song to tremble on the air.'] },
  { form: 'Elegiac Stanza', meter: 'Alternating Rhyme · ABAB', lines: ['We kept their names upon the cedar frame,', 'Where afternoon light settles warm and slow;', 'The voices change, the river stays the same,', 'And carries what we loved into the glow.'] },
  { form: 'Mystic Couplets', meter: 'Octosyllabic Paradox', lines: ['I knocked for years upon a bolted door,', 'And searched the market, temple, and the sea;', 'Until a quiet voice called from inside—', '“Look closer: you have stood inside with Me.”'] },
  { form: 'Blank Verse Ridge', meter: 'Unrhymed Iambic Pentameter', lines: ['Above the timberline the air grows thin,', 'Where granite ridges split the rushing cloud;', 'Each footprint marks a map no ink could hold,', 'Between the valley’s green and heaven’s blue.'] },
  { form: 'Modernist Fragment', meter: 'Syncopated Triad', lines: ['Clockwork bells at quarter past the hour,', 'Footsteps echoing across the iron bridge—', 'Fragments shored against the turning tide.'] },
  { form: 'Villanelle Refrain', meter: 'ABA Pastoral Loop', lines: ['Gather the sheaves before the evening chill,', 'For lanterns wait beside the granary door;', 'No honest labor fades upon the hill.'] },
  { form: 'Scholar’s Envoi', meter: 'Closing Ballade', lines: ['Reader, take up this volume when the lamp burns low,', 'Where inked margins gather thoughts of long ago;', 'Every question answered opens doorways new—', 'Go forth and test the verses against all you know.'] },
  { form: 'Maritime Terza Rima', meter: 'Interlocking ABA BCB', lines: ['The salt wind hums along the tightening shroud,', 'And steers our bow where unseen currents run;', 'Below, the kelp beds sway beneath a cloud.'] },
  { form: 'Sapphic Fragment', meter: 'Classical Lyrical Measure', lines: ['Bring cedar smoke and twilight to the courtyard wall,', 'Where jasmine climbs above the cooling fountain lip;', 'Let quiet strings recall the evening before winter fell.'] },
  { form: 'Dawn Rubaiyat', meter: 'AABA Quatrain', lines: ['Wake, for the cup of dawn is brimming red,', 'Before the shadow of the cypress has fled;', 'Spend this brief hour in kindness and wonder—', 'Tomorrow’s caravan awaits the road ahead.'] },
  { form: 'Urban Soliloquy', meter: 'Trochaic Beat', lines: ['Subway trains beneath the waking avenue,', 'Puddle neon trembling red and blue;', 'Ten thousand strangers carrying unspoken prayer,', 'Into the cool cathedral of morning air.'] },
  { form: 'Dactylic Chorus', meter: 'Hexameter Cadence', lines: ['Sing of the craftsmen who hammered the bronze by the harbor at midnight,', 'Shaping the shields where the constellations circle the harvest moon.'] },
  { form: 'Devotional Doha', meter: 'Couplet Epigram', lines: ['Why wash the courtyard stone with river water every dawn,', 'When kindness sweeps the dust inside far cleaner than the lawn?'] },
  { form: 'Autumn Sonnet', meter: 'Shakespearean Couplet Close', lines: ['When amber maples scatter down the lane,', 'And orchard ladders lean against the barn,', 'The quiet hearth outlasts the driving rain,', 'And weaves bright summer back in winter yarn.'] },
  { form: 'Desert Caravan', meter: 'Long Anapestic Line', lines: ['By the light of Aldebaran crossing the dunes in a silent file,', 'The camel bells answer the wind over seventy leagues of sand.'] },
  { form: 'Library Midnight', meter: 'Iambic Tetrameter', lines: ['Tall walnut shelves hold centuries asleep,', 'In gilded spines and margins faintly traced;', 'One candle keeps the covenant we keep,', 'That nothing truly felt shall go to waste.'] },
  { form: 'Monsoon Vigil', meter: 'Syllabic Stanza', lines: ['First thunder shakes the tin roof above the veranda,', 'Tamarind leaves shiver before the silver wall arrives,', 'And dry earth breathes out petrichor like an old blessing.'] },
  { form: 'Tanka Meditation', meter: '5–7–5–7–7 Sequence', lines: ['Snow settles gently', 'On the crooked plum branch tip—', 'Yet deep inside bark', 'A green bud already hears', 'South winds crossing distant hills.'] },
  { form: 'Civic Ode', meter: 'Public Stanza', lines: ['Not marble columns built by captive hands,', 'But open schools and bridges raised with care,', 'Anchor the promise of our mingled lands,', 'And give each quiet voice its equal share.'] },
  { form: 'Sailing Elegy', meter: 'Diminishing Trimetric', lines: ['The harbor buoy tolls,', 'Fog wraps the wooden pier;', 'All drifting cargo rolls,', 'Where nothing now is near.'] },
  { form: 'Alchemist’s Riddle', meter: 'Rhymed Tetrameter', lines: ['Melt leaden grief in patient flame,', 'Until the dross falls cleanly clear;', 'What rises wears no earthly name,', 'And shines without a touch of fear.'] },
  { form: 'Waka Spring', meter: 'Classical Court Stanza', lines: ['Wild geese returning', 'Through mist above the reed marsh—', 'How swiftly seasons turn', 'While ink dries slowly beside', 'An unfinished letter home.'] },
  { form: 'Catalog Song', meter: 'Whitmanesque Anaphora', lines: ['I hear the baker lighting ovens at four, the weaver tuning looms,', 'The draftsman checking plumb lines, the student turning theorems at dawn,', 'Each steady craft singing one boundless chorus in the waking street.'] },
  { form: 'Alpine Crossing', meter: 'Heroic Quatrain', lines: ['Ice crowns the narrow pass above the scree,', 'Yet wildflowers anchor in the splintered slate;', 'The climber learns how small a soul may be,', 'And still outpace the heaviness of fate.'] },
  { form: 'Observatory Verse', meter: 'Iambic Pentameter', lines: ['Through polished glass the faint Orion glow', 'Brings light that started long before our birth;', 'We measure ancient fires to come to know', 'How brief and precious stands our spinning Earth.'] },
  { form: 'Ferry Crossing', meter: 'Free Lyrical Line', lines: ['Stand at the rail where foam divides behind the stern—', 'A hundred years from now another crowd will watch', 'These exact gulls wheeling above the sunlit tide.'] },
  { form: 'Winter Hearth', meter: 'Ballad Quatrain', lines: ['Lay dry oak embers bright upon the grate,', 'While frost draws silver ferns across the pane;', 'Old friends talk softly till the hour grows late,', 'And laughter warms the quiet house again.'] },
  { form: 'Hymn to Craft', meter: 'Spenserian Echo', lines: ['Strike true the chisel, tune the tempered string,', 'Nor hurry past the knot within the grain;', 'From patient hours enduring wonders spring,', 'That outlive applause and seasons of rain.'] },
  { form: 'Closing Epilogue', meter: 'Couplet Seal', lines: ['Close now the folio, yet keep the cadence clear:', 'What lives in honest verse remains forever near.'] },
];

const PROSODY_LENSES = [
  'Consonant alliteration and caesura placement',
  'Enjambment momentum across line boundaries',
  'Volta shift turning outward scene into inward truth',
  'Acoustic vowel harmony anchoring emotional tone',
  'Metrical substitution emphasizing key stressed verbs',
  'Concrete sensory imagery avoiding abstract clichés',
  'Refrain variation deepening meaning on return',
  'Syntax inversion heightening ceremonial cadence',
  'Compression of complex feeling into sparse syllables',
  'Figurative metaphor linking nature to memory',
  'Balanced antithesis weighing opposing human truths',
  'Oral breath-group pacing suited for reading aloud',
  'Understatement creating quiet elegiac dignity',
  'Cataloging rhythm widening personal experience outward',
  'Diction contrast between colloquial speech and formal meter',
  'Closing couplet resolution sealing thematic unity',
  'Spatial metaphor mapping time onto landscape',
];

const GEOGRAPHY_BASINS = [
  { region: 'Himalayan Orographic Belt', lat: '27.9881° N, 86.9250° E', climate: 'Alpine Tundra (ET) · Convergent Plate Uplift', basin: 'Indus–Ganga–Brahmaputra Headwaters' },
  { region: 'Amazon Equatorial Basin', lat: '3.4653° S, 62.2159° W', climate: 'Tropical Rainforest (Af) · ITCZ Convection', basin: 'Cratonic Shield Alluvial Floodplain' },
  { region: 'Strait of Gibraltar Sill', lat: '35.9667° N, 5.4833° W', climate: 'Mediterranean (Csa) · Atlantic–Med Chokepoint', basin: 'Betic–Rif Tectonic Arc' },
  { region: 'East African Rift Valley', lat: '0.2827° S, 36.0667° E', climate: 'Tropical Savanna (Aw) · Divergent Continental Rift', basin: 'Great Lakes Endorheic Graben' },
  { region: 'Nile Alluvial Delta', lat: '30.9500° N, 31.1500° E', climate: 'Hot Desert Oasis (BWh) · Fluvial Fan', basin: 'Rosetta–Damietta Distributary Network' },
  { region: 'Andes Altiplano Plateau', lat: '15.8402° S, 69.3354° W', climate: 'Semi-Arid Highland (BSk) · Nazca Subduction', basin: 'Lake Titicaca Closed Basin' },
  { region: 'Malacca Maritime Corridor', lat: '2.5000° N, 101.2000° E', climate: 'Equatorial Monsoon (Af) · Strategic Sea Lane', basin: 'Sunda Continental Shelf' },
  { region: 'Mariana Subduction Trench', lat: '11.3733° N, 142.5917° E', climate: 'Hadal Oceanic Zone · Challenger Deep', basin: 'Pacific–Philippine Plate Boundary' },
  { region: 'Rhine–Danube Divide', lat: '47.9000° N, 8.5000° E', climate: 'Temperate Oceanic (Cfb) · Alpine Meltwater Shed', basin: 'North Sea vs. Black Sea Watershed' },
  { region: 'Deccan Volcanic Plateau', lat: '18.5204° N, 73.8567° E', climate: 'Tropical Wet-Dry (Aw) · Basalt Flood Traps', basin: 'Godavari–Krishna Drainage' },
  { region: 'Bering Strait Sill', lat: '65.7500° N, 169.0000° W', climate: 'Subpolar Tundra (ET) · Shallow Continental Shelf', basin: 'Chukchi–Bering Water Exchange' },
  { region: 'Sahara Grand Erg Occidental', lat: '30.5000° N, 0.5000° E', climate: 'Hyper-Arid Dune Sea (BWh) · Subtropical High', basin: 'North African Aeolian Sand Basin' },
  { region: 'Great Barrier Coral Shelf', lat: '18.2871° S, 147.6992° E', climate: 'Tropical Marine Reef (Am) · Carbonate Margin', basin: 'Coral Sea Lagoon System' },
  { region: 'Siberian Boreal Taiga Shield', lat: '62.0355° N, 129.6755° E', climate: 'Subarctic Continental (Dfc) · Permafrost Craton', basin: 'Lena–Yenisei Arctic Watershed' },
  { region: 'Strait of Hormuz Narrows', lat: '26.5667° N, 56.2500° E', climate: 'Arid Coastal Margin (BWh) · Energy Transit', basin: 'Persian Gulf–Gulf of Oman Sill' },
  { region: 'Mississippi–Missouri Basin', lat: '38.6270° N, 90.1994° W', climate: 'Humid Continental (Dfa) · Navigable Interior', basin: 'Gulf of Mexico Sedimentary Delta' },
  { region: 'North European Plain', lat: '52.2297° N, 21.0122° E', climate: 'Temperate Glacial Till (Cfb) · Lowland Corridor', basin: 'Vistula–Elbe–Oder Channels' },
  { region: 'Tibetan Cryosphere Plateau', lat: '31.9686° N, 88.3521° E', climate: 'Highland Permafrost (ETH) · Asian Water Tower', basin: 'Mekong–Yangtze–Salween Origins' },
  { region: 'Suez Isthmus Corridor', lat: '30.5852° N, 32.2654° E', climate: 'Desert Maritime Link (BWh) · Inter-Sea Canal', basin: 'Sinai–Nile Tectonic Depression' },
  { region: 'Fjordland Coast of Norway', lat: '61.1200° N, 6.5700° E', climate: 'Subpolar Maritime (Cfc) · Glacial U-Valleys', basin: 'Sognefjord Deep Threshold' },
  { region: 'Atacama Hyper-Arid Coast', lat: '23.8634° S, 69.1328° W', climate: 'Cold-Current Desert (BWk) · Humboldt Upwelling', basin: 'Andean Rain-Shadow Salars' },
  { region: 'Cape of Good Hope Confluence', lat: '34.3568° S, 18.4740° E', climate: 'Mediterranean Coastal (Csb) · Ocean Mixing', basin: 'Benguela–Agulhas Current Front' },
  { region: 'Bosphorus–Dardanelles Straits', lat: '41.1194° N, 29.0750° E', climate: 'Subhumid Maritime (Csa) · Two-Layer Flow', basin: 'Black Sea–Marmara–Aegean Pass' },
  { region: 'Sundarbans Mangrove Delta', lat: '21.9497° N, 89.1833° E', climate: 'Tropical Tidal Delta (Am) · Silt Interfluves', basin: 'Ganga–Brahmaputra Tidal Fan' },
  { region: 'Icelandic Mid-Atlantic Ridge', lat: '64.2559° N, 21.1290° W', climate: 'Subpolar Geothermal (Cfc) · Spreading Ridge', basin: 'Thingvellir Divergent Rift' },
  { region: 'Danube Iron Gates Gorge', lat: '44.6714° N, 22.5294° E', climate: 'Temperate Fluvial Cut (Cfb) · Carpathian Gap', basin: 'Pannonian to Wallachian Plain' },
  { region: 'Mekong Tonlé Sap Floodpulse', lat: '12.8900° N, 104.0600° E', climate: 'Monsoon Reversal Basin (Aw) · Seasonal Lake', basin: 'Indochina Alluvial Corridor' },
  { region: 'Sonoran & Colorado Canyons', lat: '36.1069° N, 112.1129° W', climate: 'Arid Canyon Plateau (BWk) · Incised Uplift', basin: 'Colorado Sandstone Stratigraphy' },
  { region: 'Caspian Endorheic Basin', lat: '41.6667° N, 50.6667° E', climate: 'Semi-Arid Steppe (BSk) · Below-Sea Depression', basin: 'Volga–Ural Enclosed Catchment' },
  { region: 'Panama Isthmus Watershed', lat: '9.1012° N, 79.4029° W', climate: 'Tropical Isthmus (Am) · Interoceanic Divide', basin: 'Gatun Lake Lock Basin' },
  { region: 'Western Ghats Escarpment', lat: '10.0889° N, 77.0595° E', climate: 'Orographic Monsoon Barrier (Am) · Biodiversity', basin: 'Arabian Sea Coastal Watershed' },
  { region: 'Great Lakes Glacial Chain', lat: '45.3200° N, 84.7200° W', climate: 'Humid Laurentian Basin (Dfb) · Isostatic Rebound', basin: 'St. Lawrence Freshwater Shelf' },
];

export function buildUniquePageStudyData(
  book: Book,
  activeCh: ChapterItem,
  pageNum: number,
  externalInfo?: ExternalBookInfo | null
): PageStudyData {
  const hash = computeTitleHash(book);
  const dossier = deriveDossier(book, activeCh);
  const cleanCh = activeCh.title.replace(/^(Ch\.|Act|Book|Part)\s*[IVX\d]+:\s*/i, '');

  const pillar = dossier.pillars[(pageNum * 3 + activeCh.number + hash) % dossier.pillars.length];
  const keyFigure = dossier.keyFigures[(pageNum + activeCh.number * 2) % dossier.keyFigures.length];
  const canonicalCase = dossier.canonicalCases[(pageNum * 5 + activeCh.number) % dossier.canonicalCases.length];
  const lens = ANALYTICAL_LENSES[(pageNum * 7 + activeCh.number * 3 + hash) % ANALYTICAL_LENSES.length];

  const pool = DISCIPLINE_FRAMEWORKS[book.rackId] || DISCIPLINE_FRAMEWORKS.science;
  const framework = pool[(pageNum * 5 + activeCh.number * 3 + hash) % pool.length];
  const secondaryFramework = pool[(pageNum * 5 + activeCh.number * 3 + hash + 7) % pool.length];

  // Pick a distinct section slice from real collected Wikipedia text when available
  const sections = externalInfo?.sections || [];
  const sectionIdx = pageNum - 3;
  const archiveExcerpt =
    sections.length > 0 && sectionIdx >= 0 && sectionIdx < sections.length
      ? sections[sectionIdx]
      : null;

  if (book.rackId === 'maths') {
    const thm = MATH_THEOREMS[(pageNum * 5 + activeCh.number * 3 + hash) % MATH_THEOREMS.length];
    const worked = buildMathWorkedCase(pageNum, hash);
    return {
      sectionCode: `§${activeCh.number}.${pageNum}`,
      heading: `${thm.name} — ${lens}`,
      bookFocusTag: `${book.title} · ${pillar}`,
      paragraphs: [
        `In ${cleanCh} of ${book.title}, ${keyFigure} frames ${pillar.toLowerCase()} through ${thm.name}. ${thm.note}`,
        `Applying ${lens.toLowerCase()} to ${activeCh.subtitle.toLowerCase()}, ${canonicalCase.toLowerCase()} reveals how structural invariants hold across finite and asymptotic limits.`,
      ],
      dataCardLabel: `Theorem & Equation · §${activeCh.number}.${pageNum}`,
      dataCardTitle: thm.name,
      dataCardBody: `${thm.eq}\n\n${worked.title}: ${worked.body}`,
      dataCardResult: worked.result,
      studyPrompt: `Challenge ${activeCh.number}.${pageNum}: Prove why ${worked.title.toLowerCase()} satisfies ${thm.name.toLowerCase()} without breaking domain bounds.`,
      archiveExcerpt,
    };
  }

  const isStemRack = [
    'science',
    'cs',
    'mechanical',
    'electrical',
    'electronics',
    'civil',
    'medicine',
    'astronomy',
    'economics',
  ].includes(book.rackId);

  if (isStemRack) {
    const stemCase = buildStemRackCase(book.rackId, pageNum, hash);
    return {
      sectionCode: `§${activeCh.number}.${pageNum}`,
      heading: `${framework} (${lens})`,
      bookFocusTag: `${book.title} · ${pillar}`,
      paragraphs: [
        `${dossier.coreThesis} On folio ${pageNum} of ${cleanCh}, ${keyFigure} examines how ${framework.toLowerCase()} governs ${pillar.toLowerCase()}.`,
        `Examining ${canonicalCase.toLowerCase()} alongside ${secondaryFramework.toLowerCase()} clarifies why system performance shifts sharply near design boundaries.`,
      ],
      dataCardLabel: stemCase.label,
      dataCardTitle: stemCase.title,
      dataCardBody: stemCase.body,
      dataCardResult: stemCase.result,
      studyPrompt: `Verify how modifying a single input in ${stemCase.title.toLowerCase()} alters the margin discussed in ${cleanCh}.`,
      archiveExcerpt,
    };
  }

  // Humanities, Fiction, History, Philosophy, Growth, Arts, R&D, Publications, Comics
  return {
    sectionCode: `§${activeCh.number}.${pageNum}`,
    heading: `${pillar} — ${lens}`,
    bookFocusTag: `${book.title} · ${keyFigure}`,
    paragraphs: [
      `${dossier.coreThesis} Within ${cleanCh}, this folio focuses on ${framework.toLowerCase()} as developed by ${keyFigure}.`,
      `Through the lens of ${lens.toLowerCase()}, ${canonicalCase.toLowerCase()} demonstrates how ${secondaryFramework.toLowerCase()} reshapes the central argument of ${book.title}.`,
    ],
    dataCardLabel: `${book.rackName} Synthesis · Folio ${pageNum}`,
    dataCardTitle: `${pillar}: ${canonicalCase.slice(0, 56)}${canonicalCase.length > 56 ? '…' : ''}`,
    dataCardBody: `Chapter Thesis: ${activeCh.keyTakeaway}\nAnalytical Focus: ${framework}.`,
    dataCardResult: `Contrast with ${secondaryFramework.toLowerCase()} inside ${cleanCh}.`,
    studyPrompt: `Discussion Prompt (${pageNum}): How does "${canonicalCase}" test ${activeCh.subtitle.toLowerCase()} in ${book.title}?`,
    archiveExcerpt,
  };
}

export function buildUniquePoetryPageData(book: Book, activeCh: ChapterItem, pageNum: number): PoetryPageData {
  const hash = computeTitleHash(book);
  const canto = POETRY_STAGES[(pageNum * 5 + activeCh.number * 3 + hash) % POETRY_STAGES.length];
  const prosody = PROSODY_LENSES[(pageNum * 7 + activeCh.number * 2 + hash) % PROSODY_LENSES.length];
  const dossier = deriveDossier(book, activeCh);
  const pillar = dossier.pillars[(pageNum + activeCh.number) % dossier.pillars.length];

  return {
    form: canto.form,
    meter: canto.meter,
    lines: canto.lines,
    scansionFocus: prosody,
    commentary: `On folio ${pageNum} of ${book.title}, ${book.author} pairs ${canto.form.toLowerCase()} cadence with ${prosody.toLowerCase()} to illuminate ${pillar.toLowerCase()}.`,
    poetNote: `${activeCh.title}: ${activeCh.keyTakeaway}`,
    studyPrompt: `Read aloud noticing how ${canto.meter.toLowerCase()} shapes pause and emphasis across ${activeCh.subtitle.toLowerCase()}.`,
  };
}

export function buildUniqueGeographyPageData(book: Book, activeCh: ChapterItem, pageNum: number): GeographyPageData {
  const hash = computeTitleHash(book);
  const entry = GEOGRAPHY_BASINS[(pageNum * 5 + activeCh.number * 3 + hash) % GEOGRAPHY_BASINS.length];
  const lens = ANALYTICAL_LENSES[(pageNum * 7 + activeCh.number + hash) % ANALYTICAL_LENSES.length];

  const ridgeY1 = 16 + ((pageNum * 13 + hash) % 38);
  const ridgeY2 = 38 + ((pageNum * 19 + activeCh.number * 7) % 42);
  const peakX = 85 + ((pageNum * 29 + hash) % 145);
  const peakY = 20 + ((pageNum * 11 + activeCh.number * 5) % 44);
  const elevMeters = 420 + ((pageNum * 317 + hash) % 5400);

  return {
    region: entry.region,
    coordinates: entry.lat,
    climate: entry.climate,
    elevationProfile: `Peak Transect ~${elevMeters.toLocaleString()} m · ${lens}`,
    basinOrTectonics: entry.basin,
    narrative: `In ${activeCh.title} of ${book.title}, ${book.author} evaluates ${entry.region} (${entry.basin}) through ${lens.toLowerCase()}, linking terrain constraints directly to settlement and maritime trade.`,
    fieldTask: `Survey Check #${pageNum}: Map how ${entry.climate.split('·')[0].trim()} precipitation interacts with relief across ${entry.basin}.`,
    ridgeY1,
    ridgeY2,
    peakX,
    peakY,
  };
}
