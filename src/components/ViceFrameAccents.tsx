import React, { useId } from 'react';

interface ViceHorizonSilhouetteProps {
  className?: string;
}

/**
 * Subtle northern ridge & conifer horizon anchored along the Hero aurora backdrop.
 * Low-opacity silhouettes preserve foreground typography contrast across light and dark modes.
 */
export const ViceHorizonSilhouette: React.FC<ViceHorizonSilhouetteProps> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const glowGradId = `${uid}-glow`;
  const ridgeGradId = `${uid}-ridge`;
  const fadeGradId = `${uid}-fade`;
  const fadeMaskId = `${uid}-mask`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none overflow-hidden select-none ${className}`}
    >
      <svg
        viewBox="0 0 1200 220"
        preserveAspectRatio="xMidYMax slice"
        className="w-full h-full block"
      >
        <defs>
          <radialGradient id={glowGradId} cx="50%" cy="65%" r="55%">
            <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.16" />
            <stop offset="55%" stopColor="#0ea5e9" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={ridgeGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0.16" />
            <stop offset="52%" stopColor="#0284c7" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.18" />
          </linearGradient>
          <linearGradient id={fadeGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="72%" stopColor="white" stopOpacity="0.55" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id={fadeMaskId}>
            <rect width="1200" height="220" fill={`url(#${fadeGradId})`} />
          </mask>
        </defs>

        <g mask={`url(#${fadeMaskId})`}>
          {/* Soft Aurora Horizon Glow */}
          <ellipse cx="920" cy="175" rx="190" ry="90" fill={`url(#${glowGradId})`} />

          {/* Distant Northern Mountain Ridges */}
          <path
            d="M0 220 V172 L130 146 L260 176 L410 154 L560 182 L735 144 L885 168 L1030 130 L1145 156 L1200 142 V220 Z"
            fill={`url(#${ridgeGradId})`}
            opacity="0.55"
          />
          <path
            d="M0 220 V188 L170 166 L320 192 L505 170 L680 186 L855 158 L995 176 L1120 150 L1200 168 V220 Z"
            fill={`url(#${ridgeGradId})`}
            opacity="0.72"
          />

          {/* Subtle Conifer Silhouette Accents */}
          <g fill="#0ea5e9" fillOpacity="0.16">
            <path d="M942 220 L952 178 L945 178 L956 150 L949 150 L960 124 L971 150 L964 150 L975 178 L968 178 L978 220 Z" />
            <path d="M976 220 L984 188 L978 188 L987 164 L982 164 L990 142 L998 164 L993 164 L1002 188 L996 188 L1004 220 Z" opacity="0.8" />
            <path d="M1118 220 L1127 182 L1121 182 L1131 156 L1125 156 L1134 132 L1143 156 L1137 156 L1147 182 L1141 182 L1150 220 Z" opacity="0.7" />
          </g>
        </g>
      </svg>
    </div>
  );
};
