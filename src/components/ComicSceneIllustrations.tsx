import React from 'react';
import { StoryMotif } from '../data/bookStoryArcs';

interface ComicSceneIllustrationsProps {
  motif: StoryMotif;
  accent: string;
  glow: string;
  seed: number;
}

export const ComicSceneIllustrations: React.FC<ComicSceneIllustrationsProps> = ({
  motif,
  accent,
  glow,
  seed,
}) => {
  const cameraVariant = Math.abs(seed) % 4;
  const flipX = seed % 2 === 1 ? 'scale(-1, 1) translate(-320, 0)' : undefined;
  const zoomTransform =
    cameraVariant === 1
      ? 'translate(-12, -8) scale(1.07)'
      : cameraVariant === 2
        ? 'translate(6, -12) scale(1.11)'
        : cameraVariant === 3
          ? 'translate(-18, 4) scale(1.05)'
          : undefined;

  const renderScene = () => {
    switch (motif) {
      // ======================== NARUTO / SHINOBI ========================
      case 'shinobi-village':
        return (
          <g>
            {/* Sunburst Rays Behind Hokage Rock */}
            <circle cx="242" cy="54" r="32" fill={glow} fillOpacity="0.24" />
            <path d="M0 126 L36 52 L98 40 L196 44 L268 34 L320 68 L320 180 L0 180 Z" fill="#1E140F" fillOpacity="0.72" />
            {[58, 108, 158, 208].map((cx, i) => (
              <g key={cx} transform={`translate(${cx}, ${56 + (i % 2) * 3})`}>
                <rect x="-15" y="-12" width="30" height="34" rx="5" fill="#4E3524" stroke={accent} strokeOpacity="0.55" strokeWidth="1.2" />
                <path d="M-10 -2 L10 -2 M-7 6 L7 6" stroke={glow} strokeWidth="1.3" strokeOpacity="0.65" />
              </g>
            ))}
            {/* Village Rooftops & Leaf Silhouette */}
            <path d="M18 144 L66 118 L114 144 Z" fill="#2A1D16" stroke={accent} strokeWidth="1.2" />
            <path d="M118 150 L168 122 L218 150 Z" fill="#2A1D16" stroke={accent} strokeWidth="1.2" />
            <path d="M214 142 L264 116 L312 142 Z" fill="#2A1D16" stroke={accent} strokeWidth="1.2" />
            {/* Shinobi Hero Perched on Tower Silhouette */}
            <g transform="translate(254, 106)">
              <path d="M-6 10 L-2 -8 L6 -10 L10 10 Z" fill="#F49338" stroke="#191C1A" strokeWidth="1.2" />
              <circle cx="2" cy="-14" r="6" fill="#FFE0B5" stroke="#191C1A" strokeWidth="1.2" />
              <path d="M-4 -17 L8 -17 L18 -21" fill="none" stroke="#2F4858" strokeWidth="2.4" />
            </g>
            <g className="topic-3d-spin-slow" transform="translate(86, 86)">
              <circle cx="0" cy="0" r="18" fill="none" stroke={glow} strokeWidth="1.4" strokeDasharray="5 4" />
            </g>
          </g>
        );

      case 'shinobi-scroll':
        return (
          <g>
            <circle cx="268" cy="40" r="24" fill={glow} fillOpacity="0.22" />
            <path d="M12 180 L40 60 L74 180 M248 180 L280 54 L312 180" fill="#0A121F" fillOpacity="0.78" />
            {/* Giant Unfurled Forbidden Scroll + Brush Calligraphy */}
            <g transform="translate(160, 96)">
              <rect x="-88" y="-26" width="176" height="52" rx="4" fill="#FAF6EC" fillOpacity="0.94" stroke={accent} strokeWidth="2" />
              <rect x="-98" y="-32" width="14" height="64" rx="4" fill="#78290F" stroke={accent} strokeWidth="1.6" />
              <rect x="84" y="-32" width="14" height="64" rx="4" fill="#78290F" stroke={accent} strokeWidth="1.6" />
              <g className="topic-3d-spin-slow">
                <circle cx="0" cy="0" r="18" fill="none" stroke="#A23E18" strokeWidth="1.6" strokeDasharray="4 3" />
              </g>
              <line x1="-68" y1="-12" x2="-26" y2="-12" stroke="#3B2416" strokeWidth="2.2" />
              <line x1="-68" y1="0" x2="-26" y2="0" stroke="#3B2416" strokeWidth="2.2" />
              <line x1="26" y1="-12" x2="68" y2="-12" stroke="#3B2416" strokeWidth="2.2" />
              <line x1="26" y1="0" x2="68" y2="0" stroke="#3B2416" strokeWidth="2.2" />
            </g>
            {/* Clone Smoke Puffs */}
            <g className="topic-3d-spin-reverse" transform="translate(76, 48)">
              <circle cx="0" cy="0" r="15" fill="none" stroke={glow} strokeWidth="1.5" strokeDasharray="3 4" />
            </g>
            <g className="topic-3d-spin-slow" transform="translate(242, 134)">
              <circle cx="0" cy="0" r="13" fill="none" stroke={glow} strokeWidth="1.5" strokeDasharray="3 4" />
            </g>
          </g>
        );

      case 'shinobi-ramen':
        return (
          <g>
            {[58, 160, 262].map((x) => (
              <g key={x} transform={`translate(${x}, 26)`}>
                <line x1="0" y1="-26" x2="0" y2="0" stroke={accent} strokeWidth="1.6" />
                <ellipse cx="0" cy="14" rx="15" ry="19" fill={accent} fillOpacity="0.86" stroke={glow} strokeWidth="1.5" />
                <line x1="-11" y1="14" x2="11" y2="14" stroke="#191C1A" strokeWidth="1.2" />
              </g>
            ))}
            <rect x="0" y="128" width="320" height="52" fill="#3B2416" />
            <g transform="translate(148, 118)">
              <path d="M-48 -6 L48 -6 Q 38 30, 0 32 Q -38 30, -48 -6 Z" fill="#A23E18" stroke={glow} strokeWidth="2" />
              <ellipse cx="0" cy="-6" rx="48" ry="9" fill="#FAF6EC" fillOpacity="0.95" />
              <circle cx="-12" cy="-7" r="6" fill="#F4A261" />
              <circle cx="14" cy="-6" r="7" fill="#FAF6EC" stroke="#E06A83" strokeWidth="1.5" />
              <line x1="-22" y1="-16" x2="46" y2="-32" stroke="#D89D4A" strokeWidth="2.5" />
              <line x1="-18" y1="-12" x2="48" y2="-24" stroke="#D89D4A" strokeWidth="2.5" />
              <path d="M-16 -24 Q -22 -40, -12 -54 M0 -26 Q -6 -44, 4 -58 M16 -24 Q 10 -40, 20 -54" fill="none" stroke={glow} strokeWidth="2" strokeOpacity="0.7" />
              <rect x="68" y="8" width="48" height="14" rx="3" fill="#2F4858" stroke={accent} strokeWidth="1.4" />
              <rect x="80" y="10" width="24" height="10" rx="2" fill="#D8DBD6" />
            </g>
          </g>
        );

      case 'shinobi-bells':
        return (
          <g>
            <path d="M0 144 Q 80 128, 160 144 T 320 138 L320 180 L0 180 Z" fill="#183024" />
            {[68, 160, 252].map((x) => (
              <rect key={x} x={x - 10} y="76" width="20" height="104" rx="3" fill="#4E3220" stroke={accent} strokeOpacity="0.45" strokeWidth="1.4" />
            ))}
            <g transform="translate(160, 52)">
              <path d="M-18 -44 L-12 0 M18 -44 L12 0" stroke={accent} strokeWidth="2" />
              <circle cx="-13" cy="9" r="14" fill="#E8EEF2" stroke={glow} strokeWidth="2" />
              <circle cx="13" cy="11" r="14" fill="#DCE5DE" stroke={glow} strokeWidth="2" />
              <g className="topic-3d-spin-slow" transform="translate(0, 9)">
                <circle cx="0" cy="0" r="36" fill="none" stroke={glow} strokeOpacity="0.55" strokeWidth="1.4" strokeDasharray="5 5" />
              </g>
            </g>
          </g>
        );

      case 'shinobi-mist-bridge':
        return (
          <g>
            <path d="M0 116 L212 90 L212 132 L0 158 Z" fill="#2A343B" stroke={accent} strokeOpacity="0.55" strokeWidth="1.6" />
            <rect x="44" y="128" width="18" height="52" fill="#1D262B" />
            <rect x="136" y="114" width="18" height="66" fill="#1D262B" />
            {/* Zabuza's Executioner Blade Silhouette */}
            <path d="M236 24 L278 16 L256 126 L236 128 Z" fill="#D8DBD6" fillOpacity="0.88" stroke="#191C1A" strokeWidth="2" />
            <circle cx="253" cy="52" r="6" fill="#13252E" />
            <path d="M0 144 Q 80 128, 160 146 T 320 140" fill="none" stroke={glow} strokeWidth="2" strokeOpacity="0.5" />
          </g>
        );

      case 'shinobi-ice-mirrors':
        return (
          <g>
            {[50, 94, 160, 226, 270].map((x, idx) => (
              <polygon
                key={x}
                points={`${x - 16},${30 + (idx % 2) * 16} ${x + 16},${24 + (idx % 2) * 16} ${x + 12},132 ${x - 12},132`}
                fill={accent}
                fillOpacity="0.28"
                stroke="#B8F2FF"
                strokeWidth="2"
              />
            ))}
            <g transform="translate(160, 98)">
              <g className="topic-3d-spin-slow">
                <circle cx="0" cy="0" r="34" fill="none" stroke={glow} strokeWidth="2.2" strokeDasharray="6 4" />
              </g>
              <circle cx="0" cy="0" r="15" fill={glow} fillOpacity="0.8" />
            </g>
          </g>
        );

      case 'shinobi-forest-scroll':
        return (
          <g>
            <path d="M0 24 Q 90 60, 180 28 T 320 40 L320 0 L0 0 Z" fill="#0B1912" fillOpacity="0.8" />
            <path d="M24 180 L48 20 L80 180 M240 180 L268 18 L296 180" fill="#13291D" fillOpacity="0.85" />
            <g transform="translate(114, 92) rotate(-14)">
              <rect x="-30" y="-12" width="60" height="24" rx="4" fill="#FAF6EC" stroke={accent} strokeWidth="2" />
              <circle cx="0" cy="0" r="6" fill="#013A29" />
            </g>
            <g transform="translate(206, 92) rotate(14)">
              <rect x="-30" y="-12" width="60" height="24" rx="4" fill="#3B2416" stroke={glow} strokeWidth="2" />
              <circle cx="0" cy="0" r="6" fill={glow} />
            </g>
            <g className="topic-3d-spin-slow" transform="translate(160, 92)">
              <circle cx="0" cy="0" r="54" fill="none" stroke={glow} strokeOpacity="0.55" strokeWidth="1.4" strokeDasharray="5 5" />
            </g>
          </g>
        );

      case 'shinobi-rasengan':
        return (
          <g transform="translate(160, 88)">
            <g className="topic-3d-spin-slow">
              <ellipse cx="0" cy="0" rx="74" ry="22" fill="none" stroke={accent} strokeWidth="2.2" strokeOpacity="0.85" />
              <circle cx="74" cy="0" r="4" fill={glow} />
            </g>
            <g transform="rotate(52)">
              <g className="topic-3d-spin-reverse">
                <ellipse cx="0" cy="0" rx="74" ry="22" fill="none" stroke={glow} strokeWidth="2" strokeOpacity="0.75" />
                <circle cx="-74" cy="0" r="4" fill={accent} />
              </g>
            </g>
            <g transform="rotate(-52)">
              <g className="topic-3d-spin-slow">
                <ellipse cx="0" cy="0" rx="58" ry="18" fill="none" stroke="#9ED2BA" strokeWidth="1.8" />
              </g>
            </g>
            <circle cx="0" cy="0" r="24" fill={accent} fillOpacity="0.5" stroke={glow} strokeWidth="2.2" />
            <circle cx="0" cy="0" r="12" fill={glow} fillOpacity="0.96" />
          </g>
        );

      case 'shinobi-valley-waterfall':
        return (
          <g>
            <path d="M0 24 L90 38 L82 180 L0 180 Z" fill="#1E283B" stroke={accent} strokeOpacity="0.45" strokeWidth="1.6" />
            <path d="M320 24 L230 38 L238 180 L320 180 Z" fill="#1E283B" stroke={glow} strokeOpacity="0.45" strokeWidth="1.6" />
            <rect x="96" y="40" width="128" height="140" fill={accent} fillOpacity="0.24" />
            {[114, 138, 160, 184, 206].map((x) => (
              <line key={x} x1={x} y1="44" x2={x} y2="178" stroke="#FAF6EC" strokeOpacity="0.52" strokeWidth="2" strokeDasharray="8 6" />
            ))}
            <g transform="translate(160, 96)">
              <g className="topic-3d-spin-slow">
                <circle cx="0" cy="0" r="30" fill="none" stroke={glow} strokeWidth="2" strokeDasharray="5 4" />
              </g>
              <circle cx="0" cy="0" r="11" fill={accent} />
            </g>
          </g>
        );

      // ======================== ONE PIECE (6 DISTINCT SCENES) ========================
      case 'pirate-windmill':
        return (
          <g>
            {/* Foosha Village Hills, Spinning Windmill & Shanks' Straw Hat on Pier */}
            <path d="M0 118 Q 75 76, 175 112 T 320 108 L320 180 L0 180 Z" fill="#1F513F" fillOpacity="0.7" />
            <path d="M0 144 Q 90 132, 180 148 T 320 142 L320 180 L0 180 Z" fill="#103147" />
            {/* Windmill Tower & Rotating Sails */}
            <polygon points="62,126 84,126 78,66 68,66" fill="#FAF6EC" stroke="#191C1A" strokeWidth="1.6" />
            <g transform="translate(73, 68)" className="topic-3d-spin-slow">
              <line x1="-30" y1="0" x2="30" y2="0" stroke={accent} strokeWidth="2.5" />
              <line x1="0" y1="-30" x2="0" y2="30" stroke={accent} strokeWidth="2.5" />
            </g>
            {/* Giant Straw Hat Close-up on Wooden Pier */}
            <g transform="translate(216, 124)">
              <ellipse cx="0" cy="8" rx="46" ry="12" fill="#F6C25B" stroke="#191C1A" strokeWidth="2" />
              <path d="M-24 6 Q -22 -24, 0 -24 Q 22 -24, 24 6 Z" fill="#F6C25B" stroke="#191C1A" strokeWidth="2" />
              <path d="M-23 1 Q 0 5, 23 1" fill="none" stroke="#BA1A1A" strokeWidth="5" />
            </g>
          </g>
        );

      case 'pirate-caravel':
        return (
          <g>
            <path d="M0 128 Q 60 112, 120 128 T 240 128 T 320 128 L320 180 L0 180 Z" fill={accent} fillOpacity="0.3" />
            <path d="M0 146 Q 75 132, 150 146 T 320 146" fill="none" stroke={glow} strokeWidth="2.2" strokeOpacity="0.65" />
            <g transform="translate(160, 94)">
              <path d="M-68 14 L68 14 L48 44 L-48 44 Z" fill="#5A3825" stroke={glow} strokeWidth="2" />
              <circle cx="-70" cy="14" r="12" fill="#FAF6EC" stroke="#191C1A" strokeWidth="1.6" />
              <line x1="0" y1="14" x2="0" y2="-68" stroke={glow} strokeWidth="2.8" />
              <path d="M0 -62 Q 46 -44, 42 -6 L0 -6 Z" fill="#FAF6EC" fillOpacity="0.94" />
              <path d="M0 -52 Q -38 -34, -36 -6 L0 -6 Z" fill="#E8DFCA" fillOpacity="0.9" />
              <circle cx="21" cy="-32" r="8" fill="#191C1A" />
              <g className="topic-3d-spin-slow" transform="translate(-86, -34)">
                <circle cx="0" cy="0" r="18" fill="none" stroke={accent} strokeWidth="1.5" strokeDasharray="4 3" />
              </g>
            </g>
          </g>
        );

      case 'pirate-swords':
        return (
          <g>
            <circle cx="248" cy="42" r="24" fill="#FAF6EC" fillOpacity="0.85" />
            <path d="M0 132 Q 80 118, 160 132 T 320 128 L320 180 L0 180 Z" fill="#0B221E" fillOpacity="0.8" />
            <g transform="translate(160, 88)">
              <line x1="-74" y1="38" x2="74" y2="-38" stroke="#FAF6EC" strokeWidth="4" />
              <line x1="-74" y1="-38" x2="74" y2="38" stroke="#9ED2BA" strokeWidth="4" />
              <line x1="-4" y1="-58" x2="4" y2="50" stroke={accent} strokeWidth="4" />
              <g className="topic-3d-spin-slow">
                <circle cx="0" cy="0" r="48" fill="none" stroke={glow} strokeWidth="1.5" strokeDasharray="5 5" />
              </g>
              <circle cx="0" cy="0" r="10" fill={glow} />
            </g>
          </g>
        );

      case 'pirate-baratie':
        return (
          <g>
            {/* Sunset Glow & Fish-Prow Floating Sea Restaurant */}
            <circle cx="160" cy="86" r="46" fill="#F49338" fillOpacity="0.38" />
            <path d="M0 128 Q 70 114, 140 128 T 320 126 L320 180 L0 180 Z" fill="#142B3E" />
            <g transform="translate(160, 108)">
              <rect x="-74" y="-34" width="148" height="44" rx="6" fill="#5A2A22" stroke={accent} strokeWidth="2" />
              <polygon points="-74,-34 0,-60 74,-34" fill="#A23E18" stroke={glow} strokeWidth="1.8" />
              {/* Glowing Porches & Lanterns */}
              {[-48, -16, 16, 48].map((wx) => (
                <rect key={wx} x={wx - 9} y="-22" width="18" height="16" rx="2" fill="#FFE4A8" />
              ))}
              {/* Fish Figurehead Prow */}
              <polygon points="74,-12 108,-24 94,8 74,10" fill="#D89D4A" stroke="#191C1A" strokeWidth="1.6" />
            </g>
          </g>
        );

      case 'pirate-arlong':
        return (
          <g>
            {/* Stormy Sky + Shark-Tooth Pagoda Spire */}
            <path d="M18 148 L88 124 L232 124 L302 148 L302 180 L18 180 Z" fill="#141926" />
            <polygon points="104,124 216,124 198,38 122,38" fill="#2A344B" stroke={accent} strokeWidth="2" />
            <polygon points="88,42 232,42 160,14" fill="#BA1A1A" stroke="#191C1A" strokeWidth="1.8" />
            {/* Sawtooth Impact Shockwave */}
            <g transform="translate(160, 82)" className="topic-3d-spin-slow">
              <circle cx="0" cy="0" r="40" fill="none" stroke={glow} strokeWidth="2" strokeDasharray="6 4" />
            </g>
            <path d="M22 104 L112 72 L160 82 L222 64" fill="none" stroke="#FFE082" strokeWidth="3" />
          </g>
        );

      case 'pirate-reverse-mountain':
        return (
          <g>
            {/* Twin Crimson Cliffs & Uphill Water Current */}
            <polygon points="0,180 0,26 112,48 92,180" fill="#702A22" stroke="#191C1A" strokeWidth="2" />
            <polygon points="320,180 320,26 208,48 228,180" fill="#702A22" stroke="#191C1A" strokeWidth="2" />
            {/* Rushing Vertical Canal */}
            <polygon points="94,180 116,44 204,44 226,180" fill="#1F5C82" />
            {[124, 148, 172, 196].map((x) => (
              <line key={x} x1={x} y1="176" x2={160 + (x - 160) * 0.65} y2="48" stroke="#FAF6EC" strokeOpacity="0.65" strokeWidth="2.2" strokeDasharray="8 6" />
            ))}
            {/* Tiny Caravel Climbing the Summit */}
            <g transform="translate(160, 74)">
              <path d="M-18 6 L18 6 L12 16 L-12 16 Z" fill="#5A3825" stroke={glow} strokeWidth="1.4" />
              <path d="M0 -18 L14 -2 L0 -2 Z" fill="#FAF6EC" />
            </g>
          </g>
        );

      // ======================== ATTACK ON TITAN (4 DISTINCT SCENES) ========================
      case 'titan-wall':
        return (
          <g>
            {/* 50-Meter Shiganshina Wall & Red-Roof Town Below */}
            <rect x="0" y="54" width="320" height="72" fill="#4A3830" stroke="#191C1A" strokeWidth="2" />
            {[40, 100, 160, 220, 280].map((x) => (
              <line key={x} x1={x} y1="54" x2={x} y2="126" stroke="#261B16" strokeWidth="1.6" />
            ))}
            <rect x="134" y="88" width="52" height="38" fill="#1D1512" stroke={accent} strokeWidth="1.6" />
            {/* Town Rooftops in Foreground */}
            {[24, 86, 148, 214, 272].map((rx, idx) => (
              <g key={rx} transform={`translate(${rx}, ${144 + (idx % 2) * 8})`}>
                <rect x="-18" y="0" width="36" height="34" fill="#2A201B" />
                <polygon points="-22,0 0,-16 22,0" fill="#8C3323" stroke="#191C1A" strokeWidth="1.2" />
              </g>
            ))}
          </g>
        );

      case 'titan-breach':
        return (
          <g>
            {/* Jagged Golden Lightning & Colossal Silhouette Above Broken Wall */}
            <rect x="0" y="96" width="320" height="84" fill="#3B251E" />
            <polygon points="104,96 132,34 188,34 216,96" fill="#752319" stroke="#191C1A" strokeWidth="2" />
            <circle cx="148" cy="54" r="3" fill="#FFE0A3" />
            <circle cx="172" cy="54" r="3" fill="#FFE0A3" />
            <path d="M160 2 L136 48 L168 54 L142 112" fill="none" stroke="#FFE0A3" strokeWidth="4" />
            <path d="M104 128 L142 106 L176 124 L218 104" fill="none" stroke={accent} strokeWidth="3" />
            <g className="topic-3d-spin-slow" transform="translate(160, 62)">
              <circle cx="0" cy="0" r="46" fill="none" stroke={glow} strokeOpacity="0.55" strokeWidth="1.6" strokeDasharray="6 5" />
            </g>
          </g>
        );

      case 'titan-odm':
        return (
          <g>
            {/* Diagonal Rooftops + Twin Grapple Wire Trails & Signal Flare */}
            <polygon points="0,180 0,98 118,136 118,180" fill="#28201C" />
            <polygon points="204,180 204,120 320,86 320,180" fill="#28201C" />
            <path d="M22 146 L284 24 M40 164 L304 42" stroke={glow} strokeWidth="2.2" />
            {/* Survey Corps Soldier Silhouette Mid-Leap */}
            <g transform="translate(166, 78) rotate(-18)">
              <path d="M-14 -4 L16 -8 L8 10 L-10 12 Z" fill="#1F513F" stroke="#FAF6EC" strokeWidth="1.2" />
              <line x1="8" y1="-2" x2="36" y2="-10" stroke="#FAF6EC" strokeWidth="2.4" />
              <line x1="6" y1="6" x2="34" y2="12" stroke="#FAF6EC" strokeWidth="2.4" />
            </g>
            <circle cx="96" cy="36" r="10" fill="#8CE8B2" fillOpacity="0.85" />
            <path d="M96 46 Q 94 76, 86 106" fill="none" stroke="#8CE8B2" strokeWidth="3" strokeOpacity="0.65" />
          </g>
        );

      case 'titan-forest':
        return (
          <g>
            {/* Towering Giant Sequoia Forest Trunks + Twin Wires */}
            {[28, 92, 174, 246, 298].map((tx, idx) => (
              <rect
                key={tx}
                x={tx - 14}
                y="0"
                width={26 + (idx % 2) * 8}
                height="180"
                fill={idx % 2 === 0 ? '#12241B' : '#1B3629'}
              />
            ))}
            <path d="M32 132 L176 42 L298 92" fill="none" stroke={glow} strokeWidth="2" />
            <g className="topic-3d-spin-slow" transform="translate(160, 74)">
              <circle cx="0" cy="0" r="30" fill="none" stroke={accent} strokeWidth="1.6" strokeDasharray="4 4" />
            </g>
          </g>
        );

      // ======================== DEATH NOTE (4 DISTINCT SCENES) ========================
      case 'deathnote-drop':
        return (
          <g>
            {/* Rainy School Courtyard & Open Black Notebook */}
            {[40, 88, 136, 198, 252, 290].map((rx, i) => (
              <line key={rx} x1={rx} y1={12 + i * 6} x2={rx - 14} y2={62 + i * 6} stroke="#80C7FF" strokeOpacity="0.45" strokeWidth="1.4" />
            ))}
            <g transform="translate(160, 96) rotate(-8)">
              <rect x="-48" y="-58" width="96" height="116" rx="4" fill="#12141A" stroke={accent} strokeWidth="2" />
              <line x1="-32" y1="-58" x2="-32" y2="58" stroke="#FAF6EC" strokeOpacity="0.3" strokeWidth="1.2" />
              <text x="8" y="8" textAnchor="middle" fill="#FAF6EC" fontSize="13" fontFamily="serif" fontWeight="bold">
                DEATH NOTE
              </text>
            </g>
          </g>
        );

      case 'deathnote-apple':
        return (
          <g>
            {/* Crimson Apple & Shinigami Eyes Glow */}
            <ellipse cx="160" cy="144" rx="84" ry="16" fill="#0B0E14" />
            <g transform="translate(160, 94)">
              <circle cx="0" cy="4" r="38" fill="#BA1A1A" stroke={glow} strokeWidth="2" />
              <ellipse cx="-14" cy="-10" rx="8" ry="12" fill="#FF7575" fillOpacity="0.35" transform="rotate(-18 -14 -10)" />
              <path d="M0 -34 Q 12 -50, 26 -44 Q 14 -30, 0 -34 Z" fill="#1F513F" />
              <g className="topic-3d-spin-slow">
                <circle cx="0" cy="0" r="56" fill="none" stroke={glow} strokeOpacity="0.5" strokeWidth="1.4" strokeDasharray="3 5" />
              </g>
            </g>
          </g>
        );

      case 'deathnote-broadcast':
        return (
          <g>
            {/* Wall of Television Monitors Displaying Gothic Letter L */}
            {[48, 160, 272].map((mx) => (
              <g key={mx} transform={`translate(${mx}, 88)`}>
                <rect x="-46" y="-44" width="92" height="72" rx="4" fill="#0E1420" stroke={accent} strokeWidth="2" />
                <rect x="-38" y="-36" width="76" height="56" fill="#FAF6EC" />
                <text x="0" y="8" textAnchor="middle" fill="#0E1420" fontSize="42" fontFamily="serif" fontWeight="bold">
                  L
                </text>
              </g>
            ))}
          </g>
        );

      case 'deathnote-clockwork':
        return (
          <g>
            {/* Desk Lamp Cone, Wristwatch Latch & Study Blueprint */}
            <polygon points="160,12 52,180 268,180" fill={glow} fillOpacity="0.16" />
            <g transform="translate(160, 96)">
              <g className="topic-3d-spin-slow">
                <circle cx="0" cy="0" r="50" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="6 4" />
              </g>
              <circle cx="0" cy="0" r="34" fill="#141821" stroke={glow} strokeWidth="2" />
              <line x1="0" y1="0" x2="0" y2="-22" stroke="#FAF6EC" strokeWidth="2.4" />
              <line x1="0" y1="0" x2="18" y2="8" stroke={accent} strokeWidth="2" />
              <circle cx="0" cy="0" r="4" fill={glow} />
            </g>
          </g>
        );

      // ======================== BATMAN / NOIR (4 DISTINCT SCENES) ========================
      case 'noir-gargoyle':
        return (
          <g>
            {/* Rainy Gotham Cathedral Gargoyle & Police Blimp */}
            <rect x="20" y="90" width="44" height="90" fill="#0B0F17" />
            <rect x="220" y="64" width="48" height="116" fill="#121824" />
            <polygon points="0,180 0,88 78,108 66,180" fill="#1E2530" stroke={accent} strokeWidth="1.5" />
            <polygon points="248,148 164,14 316,14" fill={glow} fillOpacity="0.2" />
            <ellipse cx="238" cy="34" rx="26" ry="10" fill="#2A3447" stroke={accent} strokeWidth="1.2" />
          </g>
        );

      case 'noir-bat-window':
        return (
          <g>
            {/* Crashing Bat Silhouette Through Leaded Study Window */}
            <circle cx="160" cy="86" r="58" fill="#1E283B" stroke={accent} strokeWidth="2.4" />
            <line x1="160" y1="28" x2="160" y2="144" stroke="#0B0F17" strokeWidth="2" />
            <line x1="102" y1="86" x2="218" y2="86" stroke="#0B0F17" strokeWidth="2" />
            <path
              d="M116 86 Q 138 64, 160 80 Q 182 64, 204 86 Q 184 96, 160 92 Q 136 96, 116 86 Z"
              fill="#090B10"
              stroke={glow}
              strokeWidth="1.4"
            />
          </g>
        );

      case 'noir-signal':
        return (
          <g>
            <rect x="18" y="88" width="38" height="92" fill="#0B0F17" />
            <rect x="64" y="64" width="44" height="116" fill="#121824" />
            <rect x="214" y="58" width="48" height="122" fill="#121824" />
            <rect x="270" y="92" width="36" height="88" fill="#0B0F17" />
            <polygon points="160,154 84,12 236,12" fill={accent} fillOpacity="0.28" />
            <ellipse cx="160" cy="46" rx="36" ry="22" fill={glow} fillOpacity="0.9" />
            <path d="M136 46 Q 150 32, 160 44 Q 170 32, 184 46 Q 170 55, 160 50 Q 150 55, 136 46 Z" fill="#0E1117" />
          </g>
        );

      case 'noir-watchtower':
        return (
          <g>
            {/* Gotham Clocktower Dial Behind Caped Shadow */}
            <circle cx="160" cy="90" r="64" fill="#1C2433" stroke={accent} strokeWidth="2.5" />
            <line x1="160" y1="90" x2="160" y2="40" stroke={glow} strokeWidth="2.5" />
            <line x1="160" y1="90" x2="198" y2="108" stroke={accent} strokeWidth="2.5" />
            <path d="M126 176 L146 96 L174 96 L194 176 Z" fill="#090C12" />
          </g>
        );

      // ======================== SUPERHERO / SPIDER-MAN (4 DISTINCT SCENES) ========================
      case 'hero-bridge':
        return (
          <g>
            <rect x="76" y="40" width="14" height="140" fill="#2A3A52" />
            <rect x="230" y="40" width="14" height="140" fill="#2A3A52" />
            <path d="M0 100 Q 83 40, 160 112 T 320 96" fill="none" stroke={accent} strokeWidth="2.4" />
            <path d="M22 24 Q 146 92, 294 28" fill="none" stroke={glow} strokeWidth="2" strokeDasharray="6 3" />
            <line x1="0" y1="126" x2="320" y2="126" stroke={glow} strokeWidth="2.5" />
          </g>
        );

      case 'hero-web-swing':
        return (
          <g>
            {/* Diagonal Spiderweb Radial Network + Swinging Hero Silhouette */}
            <g transform="translate(270, 24)">
              {[150, 175, 200, 225, 250].map((deg) => (
                <line
                  key={deg}
                  x1="0"
                  y1="0"
                  x2={Math.cos((deg * Math.PI) / 180) * 260}
                  y2={Math.sin((deg * Math.PI) / 180) * 260}
                  stroke="#FAF6EC"
                  strokeOpacity="0.4"
                  strokeWidth="1.5"
                />
              ))}
            </g>
            <path d="M18 156 Q 154 78, 286 18" fill="none" stroke="#FAF6EC" strokeWidth="2.8" />
            <circle cx="152" cy="84" r="18" fill="#BA1A1A" stroke="#191C1A" strokeWidth="2" />
          </g>
        );

      case 'hero-rooftop':
        return (
          <g>
            {/* Dusk Rooftop Ledge + Cassette Deck + Web-Shooters */}
            <rect x="0" y="122" width="320" height="58" fill="#1C2541" stroke={accent} strokeWidth="1.8" />
            <circle cx="242" cy="54" r="30" fill="#F4A261" fillOpacity="0.45" />
            <g transform="translate(160, 108)">
              <rect x="-32" y="-14" width="64" height="28" rx="4" fill="#2A344B" stroke={glow} strokeWidth="1.6" />
              <circle cx="-14" cy="0" r="6" fill="#FAF6EC" />
              <circle cx="14" cy="0" r="6" fill="#FAF6EC" />
            </g>
          </g>
        );

      case 'hero-cosmos-leap':
        return (
          <g>
            <circle cx="160" cy="88" r="56" fill={accent} fillOpacity="0.22" />
            <g className="topic-3d-spin-slow" transform="translate(160, 88)">
              <ellipse cx="0" cy="0" rx="84" ry="26" fill="none" stroke={glow} strokeWidth="2" strokeDasharray="6 4" />
            </g>
            <path d="M40 148 Q 158 58, 284 26" fill="none" stroke="#FAF6EC" strokeWidth="3" />
          </g>
        );

      // ======================== FULLMETAL ALCHEMIST (3 DISTINCT SCENES) ========================
      case 'alchemy-circle':
        return (
          <g transform="translate(160, 90)">
            <g className="topic-3d-spin-slow">
              <circle cx="0" cy="0" r="64" fill="none" stroke={accent} strokeWidth="2.2" />
              <polygon points="0,-60 52,30 -52,30" fill="none" stroke={glow} strokeWidth="1.8" />
              <polygon points="0,60 52,-30 -52,-30" fill="none" stroke={glow} strokeWidth="1.8" />
            </g>
            <g className="topic-3d-spin-reverse">
              <circle cx="0" cy="0" r="34" fill="none" stroke={accent} strokeWidth="1.6" strokeDasharray="4 4" />
            </g>
            <circle cx="0" cy="0" r="10" fill={glow} />
          </g>
        );

      case 'alchemy-train':
        return (
          <g>
            {/* Eastern Plains Express Steam Train */}
            <path d="M0 142 L320 142" stroke={glow} strokeWidth="2.5" />
            <rect x="52" y="88" width="164" height="48" rx="4" fill="#3B2416" stroke={accent} strokeWidth="2" />
            <rect x="218" y="96" width="52" height="40" rx="3" fill="#241C16" stroke={glow} strokeWidth="1.8" />
            <rect x="242" y="70" width="14" height="26" fill="#191C1A" />
            <circle cx="246" cy="54" r="12" fill="#FAF6EC" fillOpacity="0.45" />
            <circle cx="222" cy="40" r="16" fill="#FAF6EC" fillOpacity="0.3" />
            {[80, 128, 176, 238].map((wx) => (
              <circle key={wx} cx={wx} cy="142" r="10" fill="#191C1A" stroke={accent} strokeWidth="2" />
            ))}
          </g>
        );

      case 'alchemy-gate':
        return (
          <g>
            {/* Towering Twin Doors of Truth Inside White Infinity */}
            <rect x="92" y="18" width="66" height="148" fill="#1C1E26" stroke={accent} strokeWidth="2" />
            <rect x="162" y="18" width="66" height="148" fill="#1C1E26" stroke={accent} strokeWidth="2" />
            <circle cx="160" cy="86" r="40" fill="none" stroke={glow} strokeWidth="2" />
            <line x1="160" y1="32" x2="160" y2="146" stroke={glow} strokeWidth="1.8" />
            <circle cx="160" cy="86" r="8" fill={glow} />
          </g>
        );

      // ======================== AKIRA / CYBER (3 DISTINCT SCENES) ========================
      case 'cyber-expressway':
        return (
          <g>
            <path d="M0 160 L132 74 M320 160 L188 74" stroke={accent} strokeWidth="2.5" />
            <path d="M36 168 L142 78 M284 168 L178 78" stroke={glow} strokeWidth="1.8" strokeDasharray="8 5" />
            <path d="M120 158 Q 146 118, 152 82" fill="none" stroke="#FF4D6D" strokeWidth="4" />
            <path d="M200 158 Q 174 118, 168 82" fill="none" stroke="#64D2FF" strokeWidth="3.5" />
          </g>
        );

      case 'cyber-core':
        return (
          <g>
            <g transform="translate(160, 88)">
              <g className="topic-3d-spin-slow">
                <circle cx="0" cy="0" r="56" fill="none" stroke={accent} strokeWidth="2.2" strokeDasharray="8 5" />
              </g>
              <g className="topic-3d-spin-reverse">
                <circle cx="0" cy="0" r="38" fill="none" stroke={glow} strokeWidth="2" />
              </g>
              <circle cx="0" cy="0" r="20" fill={accent} fillOpacity="0.7" />
            </g>
          </g>
        );

      case 'cyber-dome':
        return (
          <g>
            {/* Expanding Energy Dome & SOL Orbital Beam */}
            <line x1="160" y1="0" x2="160" y2="144" stroke="#FFE082" strokeWidth="10" strokeOpacity="0.65" />
            <path d="M40 160 A 120 96 0 0 1 280 160 Z" fill="#FAF6EC" fillOpacity="0.82" stroke={accent} strokeWidth="2.4" />
          </g>
        );

      // ======================== WATCHMEN, MAUS, PERSEPOLIS, CALVIN, SANDMAN, V, SAGA, AMAR CHITRA ========================
      case 'watchmen-clock':
        return (
          <g transform="translate(160, 90)">
            {/* Iconic Yellow Doomsday Face / Clock at 11:55 */}
            <circle cx="0" cy="0" r="64" fill="#F4C93B" stroke="#191C1A" strokeWidth="3" />
            <line x1="0" y1="0" x2="0" y2="-48" stroke="#191C1A" strokeWidth="3.5" />
            <line x1="0" y1="0" x2="-22" y2="-40" stroke="#BA1A1A" strokeWidth="3.5" />
            <path d="M-24 22 Q 0 38, 24 22" fill="none" stroke="#191C1A" strokeWidth="3.5" />
          </g>
        );

      case 'watchmen-rorschach':
        return (
          <g>
            {/* Symmetric Inkblot Portrait Frame */}
            <rect x="92" y="20" width="136" height="140" rx="16" fill="#FAF6EC" stroke="#191C1A" strokeWidth="2.5" />
            <path d="M160 44 C130 50, 120 82, 146 92 C128 106, 134 134, 160 128 C186 134, 192 106, 174 92 C200 82, 190 50, 160 44 Z" fill="#191C1A" />
          </g>
        );

      case 'maus-memoir':
        return (
          <g>
            {/* Woodcut Ink Notebook + Reel-to-Reel Tape */}
            <rect x="48" y="34" width="224" height="114" rx="4" fill="#E8DFCA" stroke="#191C1A" strokeWidth="2.2" />
            <g className="topic-3d-spin-slow" transform="translate(116, 86)">
              <circle cx="0" cy="0" r="26" fill="#1C1A17" stroke="#191C1A" strokeWidth="2" />
              <circle cx="0" cy="0" r="8" fill="#FAF6EC" />
            </g>
            <g className="topic-3d-spin-slow" transform="translate(204, 86)">
              <circle cx="0" cy="0" r="26" fill="#1C1A17" stroke="#191C1A" strokeWidth="2" />
              <circle cx="0" cy="0" r="8" fill="#FAF6EC" />
            </g>
          </g>
        );

      case 'persepolis-jasmine':
        return (
          <g>
            {/* High-Contrast Woodcut Crescent Sky & Blooming Jasmine */}
            <circle cx="242" cy="46" r="24" fill="#FAF6EC" />
            <circle cx="252" cy="42" r="20" fill="#151518" />
            <g transform="translate(160, 100)">
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-28"
                  rx="11"
                  ry="22"
                  fill="#FAF6EC"
                  stroke="#191C1A"
                  strokeWidth="1.5"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle cx="0" cy="0" r="12" fill={accent} />
            </g>
          </g>
        );

      case 'calvin-sled':
        return (
          <g>
            {/* Steep Snowy Slope & Flying Red Toboggan */}
            <path d="M0 36 L320 148 L320 180 L0 180 Z" fill="#FAF6EC" fillOpacity="0.92" />
            <g transform="translate(166, 92) rotate(18)">
              <rect x="-44" y="-8" width="88" height="14" rx="4" fill="#BA1A1A" stroke="#191C1A" strokeWidth="2" />
              <circle cx="-18" cy="-22" r="10" fill="#FE8357" stroke="#191C1A" strokeWidth="1.6" />
              <circle cx="14" cy="-20" r="11" fill="#F4A261" stroke="#191C1A" strokeWidth="1.6" />
            </g>
            <path d="M18 32 L110 66 M36 52 L116 80" stroke={glow} strokeWidth="2.5" strokeDasharray="8 6" />
          </g>
        );

      case 'calvin-tiger':
        return (
          <g>
            {/* Autumn Pine Woods + Cardboard Transmogrifier Box */}
            <rect x="114" y="68" width="92" height="82" fill="#D89D4A" stroke="#191C1A" strokeWidth="2.2" />
            <line x1="114" y1="88" x2="206" y2="88" stroke="#191C1A" strokeWidth="1.6" />
            <g className="topic-3d-spin-slow" transform="translate(160, 44)">
              <circle cx="0" cy="0" r="22" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="5 4" />
            </g>
          </g>
        );

      case 'sandman-helm':
        return (
          <g>
            {/* Dreaming Stained-Glass Arch + Morpheus Helm */}
            <path d="M90 180 L90 76 A 70 60 0 0 1 230 76 L230 180 Z" fill="#1C2238" stroke={glow} strokeWidth="2" />
            <g transform="translate(160, 92)">
              <ellipse cx="0" cy="-12" rx="22" ry="26" fill="#0B0E17" stroke={accent} strokeWidth="2" />
              <path d="M-18 8 L-6 44 L14 44 L18 8 Z" fill="#0B0E17" stroke={accent} strokeWidth="2" />
              <circle cx="-8" cy="-12" r="4" fill={glow} />
              <circle cx="8" cy="-12" r="4" fill={glow} />
            </g>
          </g>
        );

      case 'vendetta-parliament':
        return (
          <g>
            {/* London Clocktower + Fireworks Bloom */}
            <circle cx="96" cy="54" r="32" fill="none" stroke="#FF595E" strokeWidth="2" strokeDasharray="4 4" />
            <circle cx="228" cy="48" r="26" fill="none" stroke="#FFE082" strokeWidth="2" strokeDasharray="3 4" />
            <rect x="136" y="42" width="48" height="138" fill="#12141A" stroke={accent} strokeWidth="1.8" />
            <circle cx="160" cy="76" r="14" fill="#FFE082" stroke="#191C1A" strokeWidth="1.5" />
          </g>
        );

      case 'saga-treeship':
        return (
          <g>
            {/* Cosmic Wooden Tree-Rocket Sailing Through Stars */}
            {[46, 98, 224, 278].map((sx, idx) => (
              <circle key={sx} cx={sx} cy={34 + idx * 14} r="2.5" fill="#FAF6EC" />
            ))}
            <g transform="translate(160, 96)">
              <path d="M-24 44 L-12 -32 L12 -32 L24 44 Z" fill="#5A3825" stroke={glow} strokeWidth="2" />
              <circle cx="0" cy="-34" r="34" fill="#1F513F" stroke={accent} strokeWidth="2" />
              <ellipse cx="0" cy="54" rx="28" ry="8" fill={glow} fillOpacity="0.65" />
            </g>
          </g>
        );

      case 'amarchitra-palace':
        return (
          <g>
            {/* Carved Sandstone Archway & Glowing Oil Lamps */}
            <path d="M40 180 L40 62 Q 160 10, 280 62 L280 180 Z" fill="#75331B" fillOpacity="0.45" stroke={accent} strokeWidth="2" />
            {[96, 160, 224].map((lx) => (
              <g key={lx} transform={`translate(${lx}, 136)`}>
                <path d="M-16 0 L16 0 L10 10 L-10 10 Z" fill="#D89D4A" />
                <ellipse cx="0" cy="-8" rx="5" ry="9" fill="#FFE082" />
              </g>
            ))}
          </g>
        );

      // ======================== FANTASY / SCIENCE FALLBACKS ========================
      case 'fantasy-dune':
        return (
          <g>
            <circle cx="228" cy="40" r="20" fill={glow} fillOpacity="0.82" />
            <circle cx="182" cy="52" r="10" fill={accent} fillOpacity="0.7" />
            <path d="M0 124 Q 88 92, 180 122 T 320 112 L320 180 L0 180 Z" fill={accent} fillOpacity="0.45" />
            <path d="M0 148 Q 112 120, 224 148 T 320 142 L320 180 L0 180 Z" fill="#2E170E" fillOpacity="0.88" />
          </g>
        );

      case 'science-blackhole':
      case 'science-lightcone':
      case 'science-bigbang':
      case 'science-cosmos':
        return (
          <g transform="translate(160, 90)">
            <g className="topic-3d-spin-slow">
              <ellipse cx="0" cy="0" rx="88" ry="26" fill="none" stroke={accent} strokeWidth="2.2" />
              <ellipse cx="0" cy="0" rx="68" ry="18" fill="none" stroke={glow} strokeWidth="1.5" strokeDasharray="5 4" />
            </g>
            <circle cx="0" cy="0" r="24" fill="#090A0F" stroke={accent} strokeWidth="2" />
          </g>
        );

      default:
        return (
          <g transform="translate(160, 90)">
            <g className="topic-3d-spin-slow">
              <circle cx="0" cy="0" r="64" fill="none" stroke={accent} strokeWidth="1.8" strokeDasharray="5 4" />
              <circle cx="64" cy="0" r="4" fill={glow} />
            </g>
            <g className="topic-3d-spin-reverse">
              <ellipse cx="0" cy="0" rx="48" ry="20" fill="none" stroke={glow} strokeWidth="1.5" />
              <polygon points="0,-34 30,18 -30,18" fill="none" stroke={accent} strokeWidth="1.4" />
            </g>
            <circle cx="0" cy="0" r="9" fill={glow} />
          </g>
        );
    }
  };

  return (
    <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
      <g transform={flipX}>
        <g transform={zoomTransform}>{renderScene()}</g>
      </g>
    </svg>
  );
};
