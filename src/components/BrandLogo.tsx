import React from 'react';

export const BrandLogo: React.FC = () => {
  return (
    <span className="logo-badge-enter relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-brass/55 bg-gradient-to-br from-[#013A29] via-[#0F4D39] to-[#01261B] shadow-md transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-2">
      {/* Subtle rotating gold sheen */}
      <span className="logo-sheen pointer-events-none absolute inset-0" aria-hidden="true" />

      <svg
        viewBox="0 0 48 48"
        className="relative z-10 h-9 w-9"
        aria-hidden="true"
      >
        {/* Conservatory Arch & Orbiting Brass Ring */}
        <g transform="translate(24, 24)" className="logo-orbit-spin">
          <circle
            cx="0"
            cy="0"
            r="19"
            fill="none"
            stroke="#E6C98A"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <circle cx="19" cy="0" r="1.8" fill="#E6C98A" />
          <circle cx="-19" cy="0" r="1.4" fill="#FE8357" />
        </g>

        {/* Architectural Window Arch */}
        <path
          d="M11 35 L11 20 A 13 13 0 0 1 37 20 L37 35"
          fill="none"
          stroke="#B58938"
          strokeOpacity="0.65"
          strokeWidth="1.4"
        />

        {/* Animated Open Book Pages */}
        <g transform="translate(24, 29)">
          {/* Spine & Cover Base */}
          <path
            d="M-13 5 Q -6 2, 0 5 Q 6 2, 13 5 L13 7 Q 6 4, 0 7 Q -6 4, -13 7 Z"
            fill="#B58938"
          />
          {/* Left Fluttering Page */}
          <path
            d="M0 5 Q -6 1, -12 3 L-12 -6 Q -6 -8, 0 -4 Z"
            fill="#FAF6EC"
            stroke="#191C1A"
            strokeWidth="0.9"
            className="logo-page-left"
          />
          {/* Right Fluttering Page */}
          <path
            d="M0 5 Q 6 1, 12 3 L12 -6 Q 6 -8, 0 -4 Z"
            fill="#E8DFCA"
            stroke="#191C1A"
            strokeWidth="0.9"
            className="logo-page-right"
          />
          {/* Swaying Brass Bookmark Ribbon */}
          <path
            d="M0 -3 L0 11 L2.5 8.5 L5 11 L5 -2 Z"
            fill="#FE8357"
            className="logo-ribbon-sway"
          />
        </g>

        {/* Floating Knowledge Star Spark */}
        <g transform="translate(24, 12)" className="logo-spark-float">
          <path
            d="M0 -4.5 L1.3 -1.3 L4.5 0 L1.3 1.3 L0 4.5 L-1.3 1.3 L-4.5 0 L-1.3 -1.3 Z"
            fill="#E6C98A"
          />
        </g>
      </svg>
    </span>
  );
};
