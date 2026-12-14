import type { ConceptAnimationScene, ConceptVisualMode } from '../api/libraryClient';

export interface ConceptParamConfig {
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

export interface CuratedConceptVideo {
  id: string;
  title: string;
  discipline: string;
  rackId: string;
  rackCode: string;
  sectionId: string;
  bookId: string;
  bookTitle: string;
  author: string;
  difficultyBadge: 'Foundational Tough' | 'Intermediate Core' | 'Advanced Mastery';
  verifiedStatus: 'Verified Academic Concept';
  whyItIsTough: string;
  commonMisconception: string;
  verifiedExplanation: string;
  governingFormula: string;
  visualMode: ConceptVisualMode;
  paramConfig: ConceptParamConfig;
  scenes: ConceptAnimationScene[];
  externalReference: {
    label: string;
    url: string;
  };
}

export const CURATED_CONCEPT_VIDEOS: CuratedConceptVideo[] = [
  {
    id: 'calc-chain-tangent',
    title: 'Derivatives, Secant Collapse & Chain Rule',
    discipline: 'Mathematics · Rack C',
    rackId: 'maths',
    rackCode: 'C',
    sectionId: 'foundations',
    bookId: 'maths-1',
    bookTitle: 'Calculus',
    author: 'James Stewart',
    difficultyBadge: 'Foundational Tough',
    verifiedStatus: 'Verified Academic Concept',
    whyItIsTough:
      'Dividing Δy by Δx as Δx → 0 feels like 0/0 indeterminacy, and composing f(g(x)) makes students accidentally plug g′(x) inside f′.',
    commonMisconception:
      'Treating d(f(g(x)))/dx as f′(g′(x)) instead of multiplying outer derivative evaluated at g(x) by inner rate g′(x).',
    verifiedExplanation:
      'As Δx shrinks toward zero without touching zero, the secant chord rotates continuously onto the exact tangent line. For nested compositions, nudging x by dx scales u = g(x) by du = g′(x)dx, and f stretches du by f′(u), giving the product f′(g(x))·g′(x).',
    governingFormula: 'd/dx [f(g(x))] = f′(g(x)) · g′(x)   |   f′(x) = lim(h→0) [f(x+h)−f(x)] / h',
    visualMode: 'calculus-tangent',
    paramConfig: {
      label: 'Step Width h',
      unit: 'units',
      min: 0.05,
      max: 1.8,
      step: 0.05,
      defaultValue: 0.75,
    },
    scenes: [
      {
        title: '1. Average Rate Across a Secant Chord',
        durationSec: 6,
        narration:
          'Start with two distinct points on y = f(x) separated by horizontal gap h. The green chord measures average slope Δy / h.',
        equation: 'm_sec = [f(x + h) − f(x)] / h',
        keyVisualNote: 'Two glowing sample points connected by an extended secant chord.',
      },
      {
        title: '2. Shrinking h Without Dividing by Zero',
        durationSec: 7,
        narration:
          'Slide h smoothly toward zero. Neither Δy nor h is actually zero before the limit—yet their ratio converges to a sharp finite limit.',
        equation: 'h → 0⁺  ⇒  P₂ slides along curve toward P₁',
        keyVisualNote: 'Secant chord pivots smoothly as point P₂ glides onto P₁.',
      },
      {
        title: '3. Exact Instantaneous Tangent Lock',
        durationSec: 6,
        narration:
          'At the limit, the secant becomes the crimson tangent line kissing the curve at one local magnification point.',
        equation: 'f′(x) = dy/dx = slope of tangent at x',
        keyVisualNote: 'Local zoom inset highlights straight-line linearity near P₁.',
      },
      {
        title: '4. Coupled Gears of the Chain Rule',
        durationSec: 7,
        narration:
          'Now compose y = f(g(x)). Think of three linked number lines: nudging x scales g(x) by g′(x), which then scales f by f′(g(x)).',
        equation: 'dy/dx = (df/du) · (du/dx) = f′(g(x)) · g′(x)',
        keyVisualNote: 'Nested gear-ratio amplification bars track dx → du → dy.',
      },
      {
        title: '5. Live Derivative Curve Tracing',
        durationSec: 6,
        narration:
          'Wherever the curve flattens at a peak or trough, the tangent goes horizontal and f′(x) crosses zero cleanly.',
        equation: 'Peak / Valley  ⇔  f′(x) = 0',
        keyVisualNote: 'Lower synchronized trace plots live slope f′(x) vs x.',
      },
    ],
    externalReference: {
      label: '3Blue1Brown — Essence of Calculus',
      url: 'https://www.3blue1brown.com/topics/calculus',
    },
  },
  {
    id: 'fourier-epicycles',
    title: 'Fourier Series & Square-Wave Harmonic Synthesis',
    discipline: 'Engineering Mathematics · Rack C',
    rackId: 'maths',
    rackCode: 'C',
    sectionId: 'foundations',
    bookId: 'maths-0',
    bookTitle: 'Higher Engineering Mathematics',
    author: 'B. S. Grewal',
    difficultyBadge: 'Intermediate Core',
    verifiedStatus: 'Verified Academic Concept',
    whyItIsTough:
      'How can infinitely smooth sine curves add together to create crisp vertical cliffs in a square wave without ever developing true corners in finite sums?',
    commonMisconception:
      'Assuming adding more Fourier harmonics eliminates the ~9% overshoot spike at discontinuities (Gibbs phenomenon).',
    verifiedExplanation:
      'Rotating phasor circles (odd harmonics n = 1, 3, 5, … with amplitude 4/(nπ)) align at flat plateaus and cancel at transitions. The Gibbs overshoot (~8.95% of step height) narrows horizontally toward zero width as N grows, rather than shrinking vertically.',
    governingFormula: 'f(t) = (4/π) Σ_{k=0}^{N−1} sin((2k+1)ωt) / (2k+1)',
    visualMode: 'fourier-waves',
    paramConfig: {
      label: 'Harmonics N',
      unit: 'terms',
      min: 1,
      max: 15,
      step: 1,
      defaultValue: 5,
    },
    scenes: [
      {
        title: '1. Fundamental Circle Generator',
        durationSec: 6,
        narration:
          'A single rotating vector traces a pure sine wave. Its height at every angle projects smoothly horizontally across time.',
        equation: 'y₁(t) = (4/π) sin(ωt)',
        keyVisualNote: 'Primary gold phasor rotating counter-clockwise projecting wave.',
      },
      {
        title: '2. Epicycle Tip-to-Tail Vector Addition',
        durationSec: 7,
        narration:
          'Attach smaller circles spinning 3×, 5×, and 7× faster to the tip of each preceding arm with amplitude 1/n.',
        equation: 'rₙ = 4 / (nπ),   ωₙ = n · ω₁  (n odd)',
        keyVisualNote: 'Nested rotating circles stacked tip-to-tail.',
      },
      {
        title: '3. Constructive Flat Plateaus',
        durationSec: 7,
        narration:
          'Mid-plateau, odd harmonics push slightly against the peak to flatten the rounded sine dome into a crisp horizontal shelf.',
        equation: 'sin(π/2) − (1/3)sin(3π/2) = 1 + 1/3 − 1/5 + …',
        keyVisualNote: 'Dashed target square wave overlaid against synthesized curve.',
      },
      {
        title: '4. Sharp Transitions & Gibbs Overshoot',
        durationSec: 6,
        narration:
          'Near zero crossings, all harmonics surge together, tightening the cliff while preserving the classic ~9% Gibbs ear.',
        equation: 'Max overshoot ≈ 0.0895 × Jump Height',
        keyVisualNote: 'Highlighted Gibbs ring at vertical discontinuity.',
      },
      {
        title: '5. Interactive Harmonic Spectrum Balance',
        durationSec: 6,
        narration:
          'Drag the Harmonics slider up to 15 to watch the frequency spectrum sharpen the square wave in real time.',
        equation: 'L² Error → 0  as  N → ∞',
        keyVisualNote: 'Spectrum bars display 1/n amplitude decay.',
      },
    ],
    externalReference: {
      label: '3Blue1Brown — But what is a Fourier Series?',
      url: 'https://www.youtube.com/watch?v=r6sGWTCMz2k',
    },
  },
  {
    id: 'eigen-transform',
    title: 'Eigenvectors & Invariant Matrix Directions',
    discipline: 'Linear Algebra · Rack C',
    rackId: 'maths',
    rackCode: 'C',
    sectionId: 'foundations',
    bookId: 'maths-5',
    bookTitle: 'Linear Algebra Done Right',
    author: 'Sheldon Axler',
    difficultyBadge: 'Intermediate Core',
    verifiedStatus: 'Verified Academic Concept',
    whyItIsTough:
      'Textbook computations focus on det(A − λI) = 0 without showing why most grid vectors twist off their span while eigenvectors stay locked on fixed rays.',
    commonMisconception:
      'Thinking A·v = λv means eigenvalues stretch every vector identically, or that eigenvectors never change length.',
    verifiedExplanation:
      'A linear transformation shears and rotates the entire coordinate grid. An eigenvector v is a rare non-zero vector whose direction stays on the exact same line through the origin—merely scaled (or flipped if λ < 0) by eigenvalue λ.',
    governingFormula: 'A · v = λ · v    ⇔    (A − λI) v = 0   (v ≠ 0)',
    visualMode: 'calculus-tangent',
    paramConfig: {
      label: 'Shear Factor k',
      unit: 'ratio',
      min: -1.5,
      max: 2.0,
      step: 0.1,
      defaultValue: 0.8,
    },
    scenes: [
      {
        title: '1. Matrices as Space Deformations',
        durationSec: 6,
        narration:
          'Think of a 2×2 matrix not as a grid of dead numbers, but as a continuous motion warping the whole plane linearly.',
        equation: 'T(x) = A x',
        keyVisualNote: 'Coordinate grid warping dynamically from unit basis vectors.',
      },
      {
        title: '2. Knocked Off Their Own Span',
        durationSec: 6,
        narration:
          'Almost every vector rotates away from its original line under shear, leaving its dashed span behind.',
        equation: 'w_out ≠ c · w_in',
        keyVisualNote: 'Generic yellow vector swings off its dashed axis.',
      },
      {
        title: '3. Discovering the Fixed Eigen-Lines',
        durationSec: 7,
        narration:
          'Yet specific eigen-directions stay cleanly aligned along their own original line—only stretched or compressed by λ.',
        equation: 'A v₁ = λ₁ v₁,   A v₂ = λ₂ v₂',
        keyVisualNote: 'Emerald eigen-vector slides strictly along its glowing rail.',
      },
      {
        title: '4. Eigenbasis Diagonalization Power',
        durationSec: 7,
        narration:
          'Switching coordinates to the eigenbasis turns complex coupled matrix powers Aⁿ into effortless scalar powers λⁿ.',
        equation: 'Aⁿ = P Dⁿ P⁻¹',
        keyVisualNote: 'Nested growth rates along decoupled eigendirections.',
      },
      {
        title: '5. Stability & Determinant Area Scaling',
        durationSec: 6,
        narration:
          'The product λ₁λ₂ equals the determinant area scaling factor, governing oscillation decay and Markov steady states.',
        equation: 'det(A) = λ₁ · λ₂   |   tr(A) = λ₁ + λ₂',
        keyVisualNote: 'Transformed unit square tracks exact determinant area.',
      },
    ],
    externalReference: {
      label: '3Blue1Brown — Eigenvectors and Eigenvalues',
      url: 'https://www.3blue1brown.com/lessons/eigenvalues',
    },
  },
  {
    id: 'dijkstra-negative',
    title: 'Dijkstra’s Greedy Frontier vs. Negative-Edge Failure',
    discipline: 'Computer Science · Rack D',
    rackId: 'cs',
    rackCode: 'D',
    sectionId: 'engineering',
    bookId: 'cs-0',
    bookTitle: 'Introduction to Algorithms',
    author: 'Cormen, Leiserson, Rivest & Stein',
    difficultyBadge: 'Intermediate Core',
    verifiedStatus: 'Verified Academic Concept',
    whyItIsTough:
      'Dijkstra looks valid on small negative graphs at first glance, hiding why popping the minimum-distance vertex breaks once any edge can subtract distance later.',
    commonMisconception:
      'Assuming Dijkstra always finds shortest paths as long as there are no negative weight cycles.',
    verifiedExplanation:
      'Dijkstra relies on monotonic path expansion: if all edges have weight ≥ 0, extending any unpopped node can never beat an already-popped shorter distance. A single negative edge (−w) reachable via a longer initial branch invalidates early finalization, requiring Bellman–Ford.',
    governingFormula: 'Relax(u,v): if d[u] + w(u,v) < d[v] ⇒ d[v] = d[u] + w(u,v)   (Requires w ≥ 0)',
    visualMode: 'graph-path',
    paramConfig: {
      label: 'Shortcut Edge Weight',
      unit: 'cost',
      min: -6,
      max: 8,
      step: 1,
      defaultValue: -3,
    },
    scenes: [
      {
        title: '1. Expanding Wavefront From Source S',
        durationSec: 6,
        narration:
          'Every vertex starts at distance ∞ except source S = 0. Edge relaxations ripple outward across adjacent nodes.',
        equation: 'd[S] = 0,   d[v] = ∞ ∀ v ≠ S',
        keyVisualNote: 'Weighted directed graph radiating from source node S.',
      },
      {
        title: '2. Greedy Pop of Minimum Frontier Node',
        durationSec: 7,
        narration:
          'Dijkstra locks whichever unvisited node holds the smallest tentative cost, betting no detour can later undercut it.',
        equation: 'u* = argmin_{u ∈ Q} d[u]   →   Lock u*',
        keyVisualNote: 'Shortest frontier node locks in emerald before longer branch finishes.',
      },
      {
        title: '3. Why Non-Negative Weights Guarantee Safety',
        durationSec: 6,
        narration:
          'When every future edge is ≥ 0, detours through heavier nodes can only stay equal or grow—never shrink below d[u*].',
        equation: 'w(x,y) ≥ 0  ⇒  d[via detour] ≥ d[u*]',
        keyVisualNote: 'Positive slider mode highlights safe locked shortest tree.',
      },
      {
        title: '4. The Negative-Edge Backdoor Paradox',
        durationSec: 7,
        narration:
          'Slide edge weight below 0: a longer initial path hits a −3 edge and suddenly beats the prematurely locked node!',
        equation: 'Path 5 + (−3) = 2 < Locked 3  (Dijkstra Misses!)',
        keyVisualNote: 'Crimson alert highlights undercut optimal path ignored by greedy lock.',
      },
      {
        title: '5. Bellman–Ford Multi-Pass Correction',
        durationSec: 6,
        narration:
          'Bellman–Ford relaxes all |E| edges |V|−1 times without early locking, safely resolving negative edges or flagging cycles.',
        equation: 'Time: Dijkstra O((V+E)log V) vs Bellman–Ford O(VE)',
        keyVisualNote: 'Full-edge sweep updates locked value down to true minimum.',
      },
    ],
    externalReference: {
      label: 'MIT OCW 6.006 — Shortest Paths & Dijkstra',
      url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/',
    },
  },
  {
    id: 'quantum-interference',
    title: 'Double-Slit Phase Interference & Wavefunction Collapse',
    discipline: 'Quantum Physics · Rack B',
    rackId: 'science',
    rackCode: 'B',
    sectionId: 'foundations',
    bookId: 'science-8',
    bookTitle: 'The Feynman Lectures on Physics',
    author: 'Richard P. Feynman',
    difficultyBadge: 'Advanced Mastery',
    verifiedStatus: 'Verified Academic Concept',
    whyItIsTough:
      'Even single electrons fired one by one build an interference fringe—unless path detectors measure which slit the particle traversed.',
    commonMisconception:
      'Thinking particles bounce off each other in flight, or that probabilities simply add P₁ + P₂.',
    verifiedExplanation:
      'Quantum mechanics adds complex probability amplitudes ψ = ψ₁ + ψ₂ first, then takes Born probability |ψ₁ + ψ₂|² = |ψ₁|² + |ψ₂|² + 2Re(ψ₁*ψ₂). The cross term creates dark/bright fringes; which-way observation destroys coherence, collapsing back to P₁ + P₂.',
    governingFormula: 'P(x) = |ψ₁(x) + ψ₂(x)|²  ≠  |ψ₁(x)|² + |ψ₂(x)|²',
    visualMode: 'quantum-slit',
    paramConfig: {
      label: 'Slit Separation d',
      unit: 'µm',
      min: 20,
      max: 120,
      step: 5,
      defaultValue: 65,
    },
    scenes: [
      {
        title: '1. Classical Pellets vs. Probability Waves',
        durationSec: 6,
        narration:
          'Classical bullets through two slits merely stack two Gaussian humps: P_total = P₁ + P₂.',
        equation: 'P_classical(y) = P₁(y) + P₂(y)',
        keyVisualNote: 'Smooth single-slit diffraction bands compared to interference.',
      },
      {
        title: '2. Coherent Circular Wavefronts Merge',
        durationSec: 7,
        narration:
          'Unobserved electrons propagate as coherent wavelets from both slits, overlapping with path difference ΔL = d sin θ.',
        equation: 'Δφ = (2π / λ) · d sin θ',
        keyVisualNote: 'Two synchronized ripple sources creating constructive & destructive rays.',
      },
      {
        title: '3. Born Rule Cross-Term Interference',
        durationSec: 7,
        narration:
          'Squaring the sum ψ₁ + ψ₂ introduces 2|ψ₁||ψ₂|cos(Δφ), carving pitch-dark zero-probability nodes where waves cancel.',
        equation: 'I(y) ∝ cos²(π d y / (λ L))',
        keyVisualNote: 'Live detector screen builds bright and dark interference bars.',
      },
      {
        title: '4. Which-Slit Detector Destroys Fringes',
        durationSec: 6,
        narration:
          'Placing a photon detector at Slit A reveals which path was taken, erasing phase coherence and collapsing fringes into two humps.',
        equation: 'Entangled Which-Way ⇒ Cross-Term = 0',
        keyVisualNote: 'Sensor beam switches fringe pattern cleanly back to classical sum.',
      },
      {
        title: '5. Adjusting Slit Separation d',
        durationSec: 6,
        narration:
          'Widen slit separation d with the slider: fringes pack tighter inversely as λL/d, confirming wave phase geometry.',
        equation: 'Fringe Spacing Δy = λ · L / d',
        keyVisualNote: 'Detector graph compresses and expands dynamically with d.',
      },
    ],
    externalReference: {
      label: 'Feynman Lectures Vol. III Ch. 1 — Quantum Behavior',
      url: 'https://www.feynmanlectures.caltech.edu/III_01.html',
    },
  },
  {
    id: 'hawking-horizon',
    title: 'Spacetime Light Cones & Hawking Horizon Pairs',
    discipline: 'Relativity & Cosmology · Rack B',
    rackId: 'science',
    rackCode: 'B',
    sectionId: 'foundations',
    bookId: 'science-0',
    bookTitle: 'A Brief History of Time',
    author: 'Stephen Hawking',
    difficultyBadge: 'Advanced Mastery',
    verifiedStatus: 'Verified Academic Concept',
    whyItIsTough:
      'How can a black hole radiate thermal energy if nothing—not even light—can escape once inside its event horizon?',
    commonMisconception:
      'Imagining radiation escapes from deep inside the singularity through the horizon wall.',
    verifiedExplanation:
      'Hawking radiation originates just OUTSIDE the event horizon due to quantum vacuum fluctuations in curved spacetime. When a particle pair forms near r_s = 2GM/c², one partner falls inward carrying negative Killing energy relative to infinity, reducing black hole mass M while its positive-energy partner escapes.',
    governingFormula: 'T_H = ℏc³ / (8π G M k_B)   |   r_s = 2GM / c²',
    visualMode: 'orbital-kepler',
    paramConfig: {
      label: 'Black Hole Mass M',
      unit: 'M☉',
      min: 1,
      max: 20,
      step: 1,
      defaultValue: 5,
    },
    scenes: [
      {
        title: '1. Tilting Light Cones Near Massive Gravity',
        durationSec: 6,
        narration:
          'Approaching mass M, spacetime curvature tips future light cones inward until, at Schwarzschild radius r_s, outgoing light stands still.',
        equation: 'r_s = 2GM / c²',
        keyVisualNote: 'Event horizon boundary ring surrounded by curved infall paths.',
      },
      {
        title: '2. Heisenberg Vacuum Fluctuations',
        durationSec: 7,
        narration:
          'Even empty quantum space constantly spawns short-lived virtual particle-antiparticle fluctuations governed by ΔE·Δt ≥ ℏ/2.',
        equation: 'ΔE · Δt ≥ ℏ / 2',
        keyVisualNote: 'Sparkling pairs popping along the outer photon sphere.',
      },
      {
        title: '3. Tidal Splitting Across the Horizon',
        durationSec: 7,
        narration:
          'Tidal gravity splits a pair right across r_s: the infalling mode takes negative asymptotic energy while the outer mode escapes as real light.',
        equation: 'E_in < 0  ⇒  E_out > 0  (Energy Conserved)',
        keyVisualNote: 'Paired particles diverge: red mode spirals inward, cyan mode escapes.',
      },
      {
        title: '4. Why Smaller Holes Glow Hotter',
        durationSec: 6,
        narration:
          'Because T_H is inversely proportional to mass M, shrinking black holes radiate faster and hotter in a runaway final evaporation.',
        equation: 'T_H ∝ 1 / M   (Smaller = Hotter!)',
        keyVisualNote: 'Mass slider scales Schwarzschild radius vs temperature glow.',
      },
      {
        title: '5. Entropy Meets Quantum Mechanics',
        durationSec: 6,
        narration:
          'Bekenstein–Hawking entropy unifies thermodynamics, gravity G, relativity c, and quantum Planck constant ℏ on the horizon area.',
        equation: 'S_BH = (k_B c³ A) / (4 G ℏ)',
        keyVisualNote: 'Horizon area ring displays synchronized thermal radiance.',
      },
    ],
    externalReference: {
      label: 'PBS Space Time — Hawking Radiation Explained',
      url: 'https://www.youtube.com/watch?v=qPKj0TiMgJY',
    },
  },
  {
    id: 'carnot-pv-cycle',
    title: 'Carnot Heat Engine & Reversible P–V Work Loop',
    discipline: 'Thermodynamics · Rack E',
    rackId: 'mechanical',
    rackCode: 'E',
    sectionId: 'engineering',
    bookId: 'mechanical-0',
    bookTitle: 'Engineering Thermodynamics',
    author: 'P. K. Nag',
    difficultyBadge: 'Intermediate Core',
    verifiedStatus: 'Verified Academic Concept',
    whyItIsTough:
      'Students confuse isothermal expansion (T constant, ΔU = 0) with adiabatic expansion (Q = 0, T drops) and misunderstand why efficiency never hits 100%.',
    commonMisconception:
      'Assuming a frictionless engine can convert 100% of hot heat Q_H into work W without rejecting Q_C to a cold sink.',
    verifiedExplanation:
      'To complete a closed cycle and reset the piston, entropy gained during hot isothermal expansion (ΔS = Q_H/T_H) must be dumped during cold isothermal compression (Q_C/T_C). Thus maximum efficiency η = 1 − T_C/T_H equals the enclosed area divided by heat absorbed.',
    governingFormula: 'η_Carnot = 1 − T_C / T_H   |   W_net = ∮ P dV = Q_H − Q_C',
    visualMode: 'carnot-cycle',
    paramConfig: {
      label: 'Hot Reservoir T_H',
      unit: 'K',
      min: 400,
      max: 1200,
      step: 50,
      defaultValue: 750,
    },
    scenes: [
      {
        title: '1. Stage 1→2: Isothermal Heat Intake (T_H)',
        durationSec: 7,
        narration:
          'Gas contacts the hot T_H reservoir and expands slowly. Heat Q_H flows in so temperature stays constant while pressure drops as 1/V.',
        equation: 'P·V = nRT_H  |  Q_H = nRT_H ln(V₂/V₁)',
        keyVisualNote: 'Piston expands smoothly along upper gold isotherm 1→2.',
      },
      {
        title: '2. Stage 2→3: Adiabatic Expansion (Q = 0)',
        durationSec: 6,
        narration:
          'Insulate the cylinder! Expanding gas spends internal energy to push the piston, cooling swiftly from T_H down to T_C along steeper P·V^γ.',
        equation: 'P · V^γ = const   (T_H → T_C)',
        keyVisualNote: 'Insulated piston cools as pressure curve drops more steeply.',
      },
      {
        title: '3. Stage 3→4: Mandatory Cold Rejection (T_C)',
        durationSec: 7,
        narration:
          'To return to start without ruining efficiency, the cold T_C sink absorbs rejected heat Q_C during gentle isothermal compression.',
        equation: 'ΔS_cycle = Q_H/T_H − Q_C/T_C = 0',
        keyVisualNote: 'Lower blue isotherm returns gas volume inward toward V₄.',
      },
      {
        title: '4. Stage 4→1: Adiabatic Re-Compression',
        durationSec: 6,
        narration:
          'Insulated compression heats the gas right back up to T_H without wasting heat, closing the reversible Carnot loop.',
        equation: 'W_net = Enclosed P–V Loop Area',
        keyVisualNote: 'Shaded green center area glows as positive cyclic work output.',
      },
      {
        title: '5. Absolute Zero Efficiency Limit',
        durationSec: 6,
        narration:
          'Raise T_H with the slider: the loop widens and η = 1 − T_C/T_H climbs, yet 100% would require an impossible T_C = 0 K sink.',
        equation: 'η_max = 1 − T_C / T_H < 1',
        keyVisualNote: 'Live thermal efficiency meter updates with T_H slider.',
      },
    ],
    externalReference: {
      label: 'Khan Academy — Carnot Cycle & Efficiency',
      url: 'https://www.khanacademy.org/science/physics/thermodynamics',
    },
  },
  {
    id: 'reynolds-boundary',
    title: 'Reynolds Number, Boundary Layer & Flow Separation',
    discipline: 'Fluid Mechanics · Rack E',
    rackId: 'mechanical',
    rackCode: 'E',
    sectionId: 'engineering',
    bookId: 'mechanical-3',
    bookTitle: 'Fluid Mechanics',
    author: 'Frank M. White',
    difficultyBadge: 'Intermediate Core',
    verifiedStatus: 'Verified Academic Concept',
    whyItIsTough:
      'Why does adding dimples to a golf ball REDUCE drag even though surface roughness creates more skin friction?',
    commonMisconception:
      'Believing laminar boundary layers always yield lower total drag around bluff bodies than turbulent ones.',
    verifiedExplanation:
      'Total drag combines skin friction plus pressure wake drag. A laminar boundary layer has low wall momentum and separates early behind a sphere, leaving a huge low-pressure wake. Higher Reynolds turbulence mixes energetic outer fluid down toward the wall, delaying separation and shrinking wake drag dramatically.',
    governingFormula: 'Re = (ρ · V · D) / μ  =  Inertial Forces / Viscous Forces',
    visualMode: 'phasor-bode',
    paramConfig: {
      label: 'Reynolds Re (×10³)',
      unit: 'kRe',
      min: 20,
      max: 450,
      step: 15,
      defaultValue: 180,
    },
    scenes: [
      {
        title: '1. No-Slip Wall & Boundary Layer Growth',
        durationSec: 6,
        narration:
          'Fluid touching any solid wall stops completely (u = 0), creating a thin sheared velocity boundary layer δ(x) growing downstream.',
        equation: 'u(y=0) = 0  (No-Slip Condition)',
        keyVisualNote: 'Parabolic laminar vs fuller turbulent velocity profiles.',
      },
      {
        title: '2. Laminar Viscous Order vs. Inertia',
        durationSec: 6,
        narration:
          'At low Reynolds number, viscosity damps perturbations so fluid layers glide in smooth parallel streamlines without mixing.',
        equation: 'Re < 2×10³ (Internal)  ⇒  Laminar',
        keyVisualNote: 'Smooth parallel streamlines hugging upstream cylinder.',
      },
      {
        title: '3. Adverse Pressure Gradient & Separation',
        durationSec: 7,
        narration:
          'Past the equator of a sphere, rising downstream pressure pushes sluggish wall fluid backward, peeling the flow off in wide vortices.',
        equation: 'dP/dx > 0  &  (∂u/∂y)_{wall} = 0 ⇒ Separation',
        keyVisualNote: 'Wide turbulent recirculation wake behind bluff surface.',
      },
      {
        title: '4. The Drag Crisis Transition',
        durationSec: 7,
        narration:
          'Slide Re past ~250k: turbulent eddies inject momentum down to the wall, hugging the rear surface longer and snapping the wake shut!',
        equation: 'Re > Re_crit  ⇒  C_D drops ~60%',
        keyVisualNote: 'Delayed separation point shrinks low-pressure wake.',
      },
      {
        title: '5. Skin Friction vs. Pressure Wake Balance',
        durationSec: 6,
        narration:
          'Streamlined airfoils minimize wake and stay laminar; spheres and golf balls exploit controlled turbulence to slash total drag.',
        equation: 'F_D = F_friction + F_pressure',
        keyVisualNote: 'Live drag gauge compares friction vs pressure components.',
      },
    ],
    externalReference: {
      label: 'MIT Fluid Mechanics — Boundary Layers & Drag',
      url: 'https://ocw.mit.edu/courses/2-016-hydrodynamics-13-012-fall-2005/',
    },
  },
  {
    id: 'bode-phasor-margin',
    title: 'AC Phasors, Resonance & Bode Phase Margin Stability',
    discipline: 'Electrical & Control · Rack F',
    rackId: 'electrical',
    rackCode: 'F',
    sectionId: 'engineering',
    bookId: 'electrical-2',
    bookTitle: 'Control Systems Engineering',
    author: 'Norman S. Nise',
    difficultyBadge: 'Advanced Mastery',
    verifiedStatus: 'Verified Academic Concept',
    whyItIsTough:
      'Why does a stable negative-feedback controller suddenly erupt into violent self-sustained oscillation when gain is raised slightly too high?',
    commonMisconception:
      'Thinking negative feedback always stabilizes a loop regardless of phase delay.',
    verifiedExplanation:
      'Every physical lag (motor inertia, filter poles) delays output phase backward. Once total open-loop phase delay hits −180°, subtracting the delayed feedback flips sign into POSITIVE feedback! As long as loop gain |G(jω)| < 1 at −180° (positive Phase Margin), oscillations decay rather than explode.',
    governingFormula: 'PM = 180° + ∠G(jω_gc)   where   |G(jω_gc)| = 1 (0 dB)',
    visualMode: 'phasor-bode',
    paramConfig: {
      label: 'Loop Gain K',
      unit: '×',
      min: 0.4,
      max: 3.6,
      step: 0.2,
      defaultValue: 1.4,
    },
    scenes: [
      {
        title: '1. Rotating Phasors & Phase Lag',
        durationSec: 6,
        narration:
          'Sinusoidal inputs through inductive or inertial plants emerge shifted behind by phase angle φ(ω) and scaled by magnitude |G(jω)|.',
        equation: 'y(t) = |G(jω)| sin(ωt + ∠G(jω))',
        keyVisualNote: 'Two rotating phasors split by dynamic lag angle φ.',
      },
      {
        title: '2. Why −180° Flips Negative Feedback Positive',
        durationSec: 7,
        narration:
          'When phase lag reaches −180°, the feedback sine wave is inverted upside down. Subtracting an inverted wave ADDS to the error!',
        equation: 'r − (−feedback) = r + feedback',
        keyVisualNote: 'Side-by-side input/feedback waves locking out of phase.',
      },
      {
        title: '3. Reading Gain Crossover on Bode Plots',
        durationSec: 7,
        narration:
          'Find ω_gc where magnitude crosses 0 dB (gain = 1). Measure how many degrees remain above −180°—that gap is your Phase Margin.',
        equation: 'PM = 180° + φ(ω_gc) > 0°  for Stability',
        keyVisualNote: 'Bode magnitude & phase curves highlight PM vertical gap.',
      },
      {
        title: '4. Ringing & Instability as K Climbs',
        durationSec: 6,
        narration:
          'Crank Loop Gain K above 2.6: magnitude pushes 0 dB rightward into −180° territory, shrinking Phase Margin until step response oscillates.',
        equation: 'K ↑  ⇒  ω_gc ↑  ⇒  PM ↓',
        keyVisualNote: 'Live time-domain step plot switches from damped to ringing.',
      },
      {
        title: '5. Target 45°–60° Phase Margin Design',
        durationSec: 6,
        narration:
          'Lead compensators lift phase around ω_gc to restore healthy 45°–60° phase margins for brisk settling without overshoot.',
        equation: 'Ideal Damping ζ ≈ PM / 100',
        keyVisualNote: 'Balanced green safety window highlighted on phase diagram.',
      },
    ],
    externalReference: {
      label: 'Brian Douglas — Bode Plots & Phase Margin',
      url: 'https://www.youtube.com/watch?v=ThoA4MigVjk',
    },
  },
  {
    id: 'nyquist-metastability',
    title: 'Nyquist Sampling & Aliasing Folding Frequency',
    discipline: 'Electronics & Signals · Rack G',
    rackId: 'electronics',
    rackCode: 'G',
    sectionId: 'engineering',
    bookId: 'electronics-2',
    bookTitle: 'Signals and Systems',
    author: 'Alan V. Oppenheim',
    difficultyBadge: 'Intermediate Core',
    verifiedStatus: 'Verified Academic Concept',
    whyItIsTough:
      'High-frequency waves don’t just blur out when sampled too slowly—they impersonate a completely fake lower-frequency wave ("wagon-wheel illusion").',
    commonMisconception:
      'Thinking sampling right at f_s = 2·f_max works reliably without anti-aliasing filtering, or that missed samples simply drop data.',
    verifiedExplanation:
      'Sampling multiplies a continuous signal by an impulse train, replicating its spectrum every ±f_s. If any tone exceeds f_s/2, neighboring spectral copies overlap and fold backward into |f − k·f_s|, irreversibly disguising high-frequency tones as phantom bass tones.',
    governingFormula: 'f_s > 2 · f_max   |   f_alias = | f_signal − round(f_signal / f_s) · f_s |',
    visualMode: 'fourier-waves',
    paramConfig: {
      label: 'Sample Rate f_s',
      unit: 'Hz',
      min: 6,
      max: 32,
      step: 1,
      defaultValue: 18,
    },
    scenes: [
      {
        title: '1. True High-Frequency Analog Signal',
        durationSec: 6,
        narration:
          'Consider an analog 10 Hz sine wave oscillating briskly across time before digital analog-to-digital conversion.',
        equation: 'x(t) = sin(2π · f_sig · t)',
        keyVisualNote: 'Smooth continuous high-frequency sine waveform.',
      },
      {
        title: '2. Discrete Sample Dots Along Time',
        durationSec: 6,
        narration:
          'An ADC measures instantaneous voltage only at discrete clock ticks separated by T_s = 1 / f_s.',
        equation: 'x[n] = x(n · T_s)',
        keyVisualNote: 'Glowing sample impulses lock onto the analog curve.',
      },
      {
        title: '3. Safe Reconstruction Above Nyquist (f_s > 2 f_sig)',
        durationSec: 7,
        narration:
          'When sample rate comfortably exceeds 20 Hz, only one smooth low-frequency curve fits all dots: faithful reconstruction!',
        equation: 'f_s > 2 f_sig  ⇒  Exact Sinc Recovery',
        keyVisualNote: 'Reconstructed curve matches the true analog signal cleanly.',
      },
      {
        title: '4. Aliasing Folding Below Nyquist',
        durationSec: 7,
        narration:
          'Slide f_s down below 20 Hz (e.g. 12 Hz): the exact same dots trace an eerie slow 2 Hz ghost wave that was never really there.',
        equation: 'f_alias = |10 − 12| = 2 Hz (Phantom Wave!)',
        keyVisualNote: 'Dashed ghost alias wave threads identically through every sample dot.',
      },
      {
        title: '5. Mandatory Pre-ADC Anti-Aliasing Filter',
        durationSec: 6,
        narration:
          'Because digital filters cannot tell an alias from a real low tone afterward, hardware analog low-pass filters cut > f_s/2 first.',
        equation: 'Analog LPF Cutoff ≤ f_s / 2',
        keyVisualNote: 'Nyquist ceiling marker clearly separates safe vs aliased zones.',
      },
    ],
    externalReference: {
      label: 'MIT 6.003 — Sampling & Aliasing',
      url: 'https://ocw.mit.edu/courses/6-003-signals-and-systems-fall-2011/',
    },
  },
  {
    id: 'bohr-action-potential',
    title: 'All-or-None Action Potential & Na⁺/K⁺ Gate Timing',
    discipline: 'Medical Physiology · Rack M',
    rackId: 'medicine',
    rackCode: 'M',
    sectionId: 'applied-arts',
    bookId: 'medicine-2',
    bookTitle: 'Guyton & Hall Physiology',
    author: 'John E. Hall',
    difficultyBadge: 'Intermediate Core',
    verifiedStatus: 'Verified Academic Concept',
    whyItIsTough:
      'Students struggle to keep track of three simultaneous events: resting equilibrium (−70 mV), fast Na⁺ inactivation vs. delayed K⁺ opening, and why hyperpolarization pauses firing.',
    commonMisconception:
      'Believing stronger nerve stimuli create taller action potentials, or that Na⁺/K⁺ ATPase pumps directly power each 1 ms spike.',
    verifiedExplanation:
      'Once depolarization crosses threshold (−55 mV), voltage-gated Na⁺ channels trigger positive feedback toward E_Na (+60 mV) regardless of stimulus height ("all-or-none"). Within 1 ms, ball-and-chain Na⁺ inactivation gates slam shut while slow K⁺ channels open to drive repolarization and refractory recovery.',
    governingFormula: 'E_ion = (RT / zF) ln([ion]_out / [ion]_in)   |   Threshold ≈ −55 mV',
    visualMode: 'action-potential',
    paramConfig: {
      label: 'Stimulus Current',
      unit: 'mV',
      min: 5,
      max: 40,
      step: 1,
      defaultValue: 20,
    },
    scenes: [
      {
        title: '1. Resting −70 mV Polarized Membrane',
        durationSec: 6,
        narration:
          'At rest, leaky K⁺ channels keep inside negative (−70 mV) while the Na⁺/K⁺ pump maintains steep concentration gradients.',
        equation: 'V_rest ≈ −70 mV  (High [K⁺]_in, High [Na⁺]_out)',
        keyVisualNote: 'Membrane resting potential line prior to stimulus pulse.',
      },
      {
        title: '2. Subthreshold vs. −55 mV Ignition',
        durationSec: 7,
        narration:
          'Small stimuli below −55 mV fizzle away. Reaching threshold ignites regenerative Na⁺ channel opening: all-or-none!',
        equation: 'V_m ≥ −55 mV  ⇒  Positive Feedback Na⁺ Influx',
        keyVisualNote: 'Threshold dashed trigger with sub- vs supra-threshold contrast.',
      },
      {
        title: '3. Rapid Depolarization Upstroke (+35 mV)',
        durationSec: 6,
        narration:
          'Na⁺ rushes inward toward its +60 mV Nernst equilibrium in under half a millisecond, flipping membrane polarity positive.',
        equation: 'g_Na ≫ g_K  ⇒  V_m → +35 mV',
        keyVisualNote: 'Steep upward spike coupled with glowing Na⁺ channel gate opening.',
      },
      {
        title: '4. Na⁺ Inactivation & Delayed K⁺ Outflow',
        durationSec: 7,
        narration:
          'Time-dependent Na⁺ inactivation plugs shut while delayed K⁺ gates open wide, flushing positive charge out to plunge V_m downward.',
        equation: 'g_Na closes,  g_K peaks  ⇒  Repolarization',
        keyVisualNote: 'Dual conductance overlay showing staggered g_Na and g_K curves.',
      },
      {
        title: '5. Afterhyperpolarization & Refractory Directionality',
        durationSec: 6,
        narration:
          'K⁺ overshoot dips below −70 mV toward −90 mV, creating a refractory guard that enforces strictly one-way signal travel down axons.',
        equation: 'Absolute Refractory: Na⁺ inactivation gate locked',
        keyVisualNote: 'Undershoot trough ensures forward-only propagation.',
      },
    ],
    externalReference: {
      label: 'Khan Academy — Neuron Action Potential Mechanism',
      url: 'https://www.khanacademy.org/science/biology/human-biology/neuron-nervous-system',
    },
  },
  {
    id: 'mohr-stress-circle',
    title: 'Mohr’s Circle: Why Rotating θ Moves 2θ in Stress Space',
    discipline: 'Mechanics & Civil · Rack H',
    rackId: 'civil',
    rackCode: 'H',
    sectionId: 'engineering',
    bookId: 'civil-4',
    bookTitle: 'Strength of Materials',
    author: 'R. K. Bansal',
    difficultyBadge: 'Advanced Mastery',
    verifiedStatus: 'Verified Academic Concept',
    whyItIsTough:
      'Rotating a physical material element by 45° maps onto a 90° angle inside Mohr’s Circle, often causing factor-of-2 rotation mistakes and shear-sign errors.',
    commonMisconception:
      'Assuming principal stress planes lie 45° away from any shear plane, or that Mohr’s Circle radius equals σ₁ instead of (σ₁ − σ₂)/2.',
    verifiedExplanation:
      'Because the stress transformation equations contain cos(2θ) and sin(2θ), rotating a cut plane physically by θ swings the stress state vector around Mohr’s Circle center ((σ_x + σ_y)/2, 0) by 2θ. Where the circle hits τ = 0 gives zero-shear Principal Stresses σ₁, σ₂.',
    governingFormula: 'σ_n = (σ_x+σ_y)/2 + [(σ_x−σ_y)/2]cos 2θ + τ_xy sin 2θ   |   τ_max = R',
    visualMode: 'mohr-stress',
    paramConfig: {
      label: 'Cut Plane Angle θ',
      unit: '°',
      min: 0,
      max: 180,
      step: 5,
      defaultValue: 30,
    },
    scenes: [
      {
        title: '1. Initial Stress Cube (σ_x, σ_y, τ_xy)',
        durationSec: 6,
        narration:
          'An infinitesimally small structural block carries normal stresses σ_x, σ_y and shear τ_xy on perpendicular x and y faces.',
        equation: 'Face X: (σ_x, −τ_xy)  |  Face Y: (σ_y, +τ_xy)',
        keyVisualNote: 'Physical element block rotating live alongside Mohr plane.',
      },
      {
        title: '2. Plotting Opposite Faces as a Circle Diameter',
        durationSec: 7,
        narration:
          'Plot Face X and Face Y across (σ, τ). Because they are 90° apart in real space, they sit 2×90° = 180° opposite as a diameter!',
        equation: 'Center C = (σ_x + σ_y)/2,   R = √[((σ_x−σ_y)/2)² + τ_xy²]',
        keyVisualNote: 'Diameter connects Face X and Face Y cleanly through Center C.',
      },
      {
        title: '3. Watch 2θ Swing for Every θ Turn',
        durationSec: 7,
        narration:
          'Sweep the Cut Angle θ slider: rotating the square block physically by 45° swings the stress diameter by a full 90°!',
        equation: 'θ_physical = 45°  ⇔  2θ_Mohr = 90°',
        keyVisualNote: 'Synchronized rotation arrows compare θ on block vs 2θ on circle.',
      },
      {
        title: '4. Principal Axes Where Shear Vanishes',
        durationSec: 6,
        narration:
          'Wherever the rotating diameter lands flat along the horizontal axis (τ = 0), you unlock extreme principal stresses σ₁ and σ₂.',
        equation: 'σ₁,₂ = C ± R   (τ = 0)',
        keyVisualNote: 'Principal points σ₁ and σ₂ highlighted along horizontal axis.',
      },
      {
        title: '5. Maximum In-Plane Shear at Circle Top & Bottom',
        durationSec: 6,
        narration:
          'Forty-five physical degrees away from principal planes (90° on Mohr’s Circle) lies maximum shear τ_max = R, critical for ductile yielding.',
        equation: 'τ_max = (σ₁ − σ₂) / 2 = R',
        keyVisualNote: 'Top crest of Mohr’s Circle displays maximum shear stress vector.',
      },
    ],
    externalReference: {
      label: 'The Efficient Engineer — Understanding Mohr’s Circle',
      url: 'https://www.youtube.com/watch?v=9x2fY8u8Z68',
    },
  },
  {
    id: 'nash-equilibrium',
    title: 'Dominant Strategy vs. Nash Equilibrium Payoff Stability',
    discipline: 'Mathematics & Economics · Rack C',
    rackId: 'maths',
    rackCode: 'C',
    sectionId: 'foundations',
    bookId: 'maths-31',
    bookTitle: 'Game Theory',
    author: 'Drew Fudenberg & Jean Tirole',
    difficultyBadge: 'Intermediate Core',
    verifiedStatus: 'Verified Academic Concept',
    whyItIsTough:
      'How can two completely rational players end up in an outcome (Defect, Defect) that makes BOTH worse off than (Cooperate, Cooperate)?',
    commonMisconception:
      'Confusing Nash Equilibrium with Pareto efficiency or maximum combined social payoff.',
    verifiedExplanation:
      'A Nash Equilibrium is defined by unilateral stability—neither player can gain by switching strategy alone while the other holds fixed. In Prisoner’s Dilemma, mutual cooperation yields higher total utility, yet unilateral temptation to cheat makes cooperation unstable.',
    governingFormula: '∀i, u_i(s_i*, s_−i*) ≥ u_i(s_i, s_−i*)   (No Unilateral Regret)',
    visualMode: 'game-matrix',
    paramConfig: {
      label: 'Temptation Bonus T',
      unit: 'pts',
      min: 2,
      max: 10,
      step: 1,
      defaultValue: 6,
    },
    scenes: [
      {
        title: '1. Coupled Strategic Payoff Matrix',
        durationSec: 6,
        narration:
          'Each cell stores two payoffs: Player A (gold) and Player B (teal). Your outcome depends simultaneously on what your rival picks.',
        equation: 'Cells: (u_A, u_B) across {Cooperate, Defect}',
        keyVisualNote: 'Interactive 2×2 payoff grid highlighting both players.',
      },
      {
        title: '2. Best-Response Arrows Check',
        durationSec: 7,
        narration:
          'Fix Rival = Cooperate: Defecting earns higher temptation T than cooperating (R = 4). Fix Rival = Defect: Defecting still beats getting exploited!',
        equation: 'T > R > P > S  ⇒  Defect Strictly Dominates',
        keyVisualNote: 'Best-response arrows point toward Defect for both players.',
      },
      {
        title: '3. Locking Onto the Nash Equilibrium Cell',
        durationSec: 7,
        narration:
          'Where best-response arrows point inward from BOTH rows and columns, neither player wants to switch unilaterally—that is Nash Equilibrium.',
        equation: '(Defect, Defect) = Unique Pure Nash Equilibrium',
        keyVisualNote: 'Glowing ring locks onto stable equilibrium cell.',
      },
      {
        title: '4. Why Rational Play ≠ Pareto Optimal',
        durationSec: 6,
        narration:
          'Mutual Cooperation (4, 4) beats Mutual Defection (2, 2), proving individual incentive stability can diverge from collective welfare.',
        equation: 'Nash (2, 2) < Pareto (4, 4)',
        keyVisualNote: 'Contrast badge comparing Pareto gain vs unilateral deviation risk.',
      },
      {
        title: '5. Shifting Incentives With Slider T',
        durationSec: 6,
        narration:
          'Drop Temptation T below Cooperation Reward R = 4: watch the Nash arrows flip automatically onto Mutual Cooperation!',
        equation: 'T < R  ⇒  Stag Hunt / Cooperation Wins',
        keyVisualNote: 'Equilibrium lock jumps dynamically as Temptation slider crosses 4.',
      },
    ],
    externalReference: {
      label: 'William Spaniel — Game Theory 101: Nash Equilibrium',
      url: 'https://www.youtube.com/watch?v=MHS-htjGgSY',
    },
  },
  {
    id: 'kepler-chirp-orbit',
    title: 'Kepler’s Equal-Area Law & Angular Momentum Conservation',
    discipline: 'Astronomy & Physics · Rack B',
    rackId: 'science',
    rackCode: 'B',
    sectionId: 'foundations',
    bookId: 'science-1',
    bookTitle: 'Cosmos',
    author: 'Carl Sagan',
    difficultyBadge: 'Foundational Tough',
    verifiedStatus: 'Verified Academic Concept',
    whyItIsTough:
      'Planets speed up wildly near perihelion and crawl slowly near aphelion—yet how does the exact area swept per second stay mathematically constant?',
    commonMisconception:
      'Assuming orbital speed is constant along an ellipse, or thinking outer planets move faster to cover larger outer distances.',
    verifiedExplanation:
      'Gravity acts purely radially along the line connecting planet and star, exerting zero torque (τ = r × F = 0). Therefore angular momentum L = m r² θ̇ stays constant, making areal sweep rate dA/dt = ½ r² θ̇ = L/(2m) strictly invariant everywhere around the orbit.',
    governingFormula: 'dA / dt = ½ r² θ̇ = L / (2m) = constant   |   T² ∝ a³',
    visualMode: 'orbital-kepler',
    paramConfig: {
      label: 'Eccentricity e',
      unit: 'shape',
      min: 0.0,
      max: 0.72,
      step: 0.04,
      defaultValue: 0.48,
    },
    scenes: [
      {
        title: '1. Focus Offset & Elliptical Eccentricity e',
        durationSec: 6,
        narration:
          'Bound orbits place the host star at one focus, not the geometric center. Increasing eccentricity e stretches perihelion closer and aphelion farther.',
        equation: 'r(θ) = a(1 − e²) / (1 + e cos θ)',
        keyVisualNote: 'Star positioned at focus with live perihelion/aphelion markers.',
      },
      {
        title: '2. Zero Radial Torque Keeps L Constant',
        durationSec: 6,
        narration:
          'Because gravitational force always points straight toward the star, it applies zero rotational torque—locking angular momentum L constant.',
        equation: 'τ = r × F_g = 0  ⇒  L = m r × v = const',
        keyVisualNote: 'Force and velocity vectors show inward radial pull.',
      },
      {
        title: '3. Short Fat Slice Near Perihelion',
        durationSec: 7,
        narration:
          'Near perihelion (small r), the planet accelerates dramatically to whip across a wide angular wedge in Δt seconds.',
        equation: 'v_peri = √[(GM/a)(1+e)/(1−e)]',
        keyVisualNote: 'Shaded gold wedge shows fast short-radius sweep.',
      },
      {
        title: '4. Long Skinny Slice Near Aphelion',
        durationSec: 7,
        narration:
          'Far out at aphelion (large r), speed slows cleanly so the long narrow triangle spans the EXACT same area in equal time Δt.',
        equation: 'Area(Perihelion Δt) ≡ Area(Aphelion Δt)',
        keyVisualNote: 'Alternating teal aphelion slice matches perihelion area pixel-for-pixel.',
      },
      {
        title: '5. Kepler’s Third Law T² ∝ a³',
        durationSec: 6,
        narration:
          'Integrating equal-area sweep over one full ellipse connects orbital period T directly to semi-major axis a across every solar system.',
        equation: 'T² = (4π² / GM) · a³',
        keyVisualNote: 'Live speed & radius readout updates continuously around loop.',
      },
    ],
    externalReference: {
      label: '3Blue1Brown — Feynman’s Lost Lecture (Orbits)',
      url: 'https://www.youtube.com/watch?v=xdIjYBtnvZU',
    },
  },
  {
    id: 'bayes-paradox',
    title: 'Bayes’ Base-Rate Paradox in Diagnostic Screening',
    discipline: 'Probability & Statistics · Rack C',
    rackId: 'maths',
    rackCode: 'C',
    sectionId: 'foundations',
    bookId: 'maths-32',
    bookTitle: 'Stochastic Calculus',
    author: 'Steven E. Shreve',
    difficultyBadge: 'Intermediate Core',
    verifiedStatus: 'Verified Academic Concept',
    whyItIsTough:
      'If a medical test is 99% accurate and you test positive, why might your true chance of having a rare 0.5% condition still be well under 35%?',
    commonMisconception:
      'Equating test sensitivity P(+ | Disease) = 99% directly with posterior probability P(Disease | +).',
    verifiedExplanation:
      'In a population of 10,000 people with 0.5% prevalence, only 50 actually have the condition (~49.5 true positives). Among the 9,950 healthy people, a 1% false-positive rate generates ~100 false alarms—outnumbering true positives 2 to 1! Bayes’ theorem scales likelihoods by prior base rates.',
    governingFormula: 'P(D | +) = [P(+ | D)·P(D)] / [P(+ | D)P(D) + P(+ | ¬D)P(¬D)]',
    visualMode: 'game-matrix',
    paramConfig: {
      label: 'Prevalence Rate',
      unit: '%',
      min: 0.5,
      max: 20,
      step: 0.5,
      defaultValue: 2,
    },
    scenes: [
      {
        title: '1. Prior Base-Rate Population Split',
        durationSec: 6,
        narration:
          'Before running any test, separate the population by true base rate P(D) versus healthy P(¬D). Rare diseases leave a huge healthy pool.',
        equation: 'True Sick = N · P(D),   Healthy = N · (1 − P(D))',
        keyVisualNote: 'Confusion grid scales true-condition column against healthy column.',
      },
      {
        title: '2. False Positives Multiply Against the Crowd',
        durationSec: 7,
        narration:
          'Even a tiny 2% false alarm rate applied to thousands of healthy people creates dozens of false positives inside the Positive bucket.',
        equation: 'False Alarms = Healthy × False Positive Rate',
        keyVisualNote: 'False-positive count cell glows prominently beside true positives.',
      },
      {
        title: '3. Conditioning Shrinks the Universe to (+)',
        durationSec: 7,
        narration:
          'Once you test positive, discard everyone who tested negative! Your real probability is simply True Positives divided by ALL Positives.',
        equation: 'P(D | +) = TP / (TP + FP)',
        keyVisualNote: 'Positive-row ratio bar compares TP vs FP.',
      },
      {
        title: '4. Resolving the Intuition Trap',
        durationSec: 6,
        narration:
          'Confusing P(+ | D) with P(D | +) is the prosecutor’s fallacy. Always multiply sensitivity by prior base rate before comparing.',
        equation: 'Posterior Odds = Prior Odds × Bayes Factor',
        keyVisualNote: 'Exact posterior probability updates live in emerald.',
      },
      {
        title: '5. How Prevalence Transforms Accuracy',
        durationSec: 6,
        narration:
          'Drag the Prevalence slider from 0.5% up to 20%: watch true positives overtake false alarms and posterior confidence surge.',
        equation: 'High Prevalence ⇒ P(D | +) → Test Sensitivity',
        keyVisualNote: 'Real-time matrix numbers respond dynamically to prevalence.',
      },
    ],
    externalReference: {
      label: '3Blue1Brown — Bayes Theorem Visually',
      url: 'https://www.3blue1brown.com/lessons/bayes-theorem',
    },
  },
];
