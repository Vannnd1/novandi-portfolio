import React, { useId } from 'react';
import type { TechFishId } from '../data/techPond';

interface TechBrandIconProps {
  id: TechFishId;
  className?: string;
}

export const TechBrandIcon: React.FC<TechBrandIconProps> = ({ id, className = 'w-6 h-6' }) => {
  const uid = useId();
  switch (id) {
    case 'react':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="2.1" fill="#00D8FF" />
          <g stroke="#00D8FF" strokeWidth="1.35">
            <ellipse cx="12" cy="12" rx="9.5" ry="3.8" />
            <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" />
            <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" />
          </g>
        </svg>
      );

    case 'typescript':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="4" fill="#3178C6" />
          <path
            d="M6.5 11.2h5.2v1.6H10v5.7H8.2v-5.7H6.5v-1.6zm6.7 5.7c.5.3 1.2.5 1.9.5.8 0 1.2-.3 1.2-.7 0-.5-.4-.7-1.3-1-1.3-.4-2.1-1.1-2.1-2.2 0-1.3 1-2.2 2.7-2.2.8 0 1.5.2 1.9.4l-.4 1.5c-.4-.2-.9-.4-1.5-.4-.7 0-1 .3-1 .6 0 .5.4.7 1.4 1 1.4.5 2 1.2 2 2.3 0 1.3-1 2.3-2.9 2.3-.9 0-1.8-.2-2.2-.5l.3-1.6z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'javascript':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="4" fill="#F7DF1E" />
          <path
            d="M11.1 16.4c0 1.6-.9 2.4-2.4 2.4-.9 0-1.5-.3-1.9-.8l1.2-1c.2.3.5.5.8.5.4 0 .6-.2.6-.8v-5.1h1.7v4.8zm2.2.3c.5.4 1.2.6 1.9.6.8 0 1.2-.3 1.2-.7 0-.5-.4-.7-1.3-1-1.3-.4-2.1-1.1-2.1-2.2 0-1.3 1-2.2 2.7-2.2.8 0 1.5.2 2 .5l-.5 1.4c-.4-.2-.9-.4-1.5-.4-.7 0-1 .3-1 .6 0 .4.4.6 1.4 1 1.4.5 2.1 1.2 2.1 2.3 0 1.4-1.1 2.3-2.9 2.3-.9 0-1.8-.2-2.3-.6l.3-1.6z"
            fill="#18181B"
          />
        </svg>
      );

    case 'python':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M11.9 2.5c-4.5 0-4.2 1.9-4.2 1.9v2h4.3v.6H6.1S3.2 6.7 3.2 11.2c0 4.5 2.5 4.3 2.5 4.3h1.5v-2.1s-.1-2.5 2.5-2.5h4.2s2.4 0 2.4-2.3V4.8s.4-2.3-4.4-2.3zm-2.3 1.4a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6z"
            fill="#3776AB"
          />
          <path
            d="M12.1 21.5c4.5 0 4.2-1.9 4.2-1.9v-2h-4.3v-.6h5.9s2.9.3 2.9-4.2c0-4.5-2.5-4.3-2.5-4.3h-1.5v2.1s.1 2.5-2.5 2.5h-4.2s-2.4 0-2.4 2.3v3.8s-.4 2.3 4.4 2.3zm2.3-1.4a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6z"
            fill="#FFD43B"
          />
        </svg>
      );

    case 'nodejs':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M12 2.2l8.5 4.9v9.8L12 21.8l-8.5-4.9V7.1L12 2.2z"
            fill="#339933"
          />
          <path
            d="M12 6.8l4.7 2.7v5.4L12 17.6l-4.7-2.7V9.5L12 6.8z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="1.8" fill="#FFFFFF" />
        </svg>
      );

    case 'express':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="4" width="20" height="16" rx="4" fill="#18181B" />
          <text
            x="12"
            y="15.2"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="9.5"
            fontWeight="700"
            fontFamily="monospace"
          >
            ex
          </text>
        </svg>
      );

    case 'postgresql':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M16.8 5.2c-1.5-.8-3.4-.5-4.8.5-1.4-1-3.3-1.3-4.8-.5-2.2 1.2-3 4.3-2 7.5.7 2.2 2 3.8 3.6 4.4.5 1.8 1.2 3.3 2.5 3.6 1 .2 1.7-.4 1.8-1.3.1-.7-.1-1.6-.4-2.2.7-.1 1.4-.4 2-.9.6 1.5 1.5 2.5 2.7 2.3 1.4-.2 1.6-2 1-3.6 1.2-1.7 1.8-4.2 1.1-6.5-.4-1.5-1.4-2.6-2.7-3.3z"
            fill="#336791"
          />
          <circle cx="9.6" cy="9.7" r="1" fill="#FFFFFF" />
          <circle cx="14.4" cy="9.7" r="1" fill="#FFFFFF" />
          <path
            d="M12 12v5.4"
            stroke="#FFFFFF"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'tailwindcss':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M12 5.5c-2.9 0-4.8 1.5-5.6 4.4 1.1-1.5 2.5-2 4-1.6.9.2 1.5.9 2.2 1.6 1.1 1.1 2.4 2.4 5.2 2.4 2.9 0 4.8-1.5 5.6-4.4-1.1 1.5-2.5 2-4 1.6-.9-.2-1.5-.9-2.2-1.6C16.1 6.8 14.8 5.5 12 5.5zM6.4 12.1c-2.9 0-4.8 1.5-5.6 4.4 1.1-1.5 2.5-2 4-1.6.9.2 1.5.9 2.2 1.6 1.1 1.1 2.4 2.4 5.2 2.4 2.9 0 4.8-1.5 5.6-4.4-1.1 1.5-2.5 2-4 1.6-.9-.2-1.5-.9-2.2-1.6-1.1-1.1-2.4-2.4-5.2-2.4z"
            fill="#06B6D4"
          />
        </svg>
      );

    case 'supabase':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M13.6 21.1c-.5.7-1.6.3-1.6-.5V13h7.1c1 0 1.6 1.2 1 2l-6.5 6.1z"
            fill="#3ECF8E"
          />
          <path
            d="M10.4 2.9c.5-.7 1.6-.3 1.6.5V11H4.9c-1 0-1.6-1.2-1-2l6.5-6.1z"
            fill="#249361"
          />
        </svg>
      );

    case 'vite':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M20.9 5.3L12.5 20.4c-.2.4-.8.4-1 0L3.1 5.3c-.3-.5.2-1.1.7-.9l8.2 2.9c.2.1.4.1.6 0l8.1-2.9c.5-.2 1 .4.2.9z"
            fill="#646CFF"
          />
          <path
            d="M15.8 3.2L10.3 4.3c-.2 0-.3.2-.3.4l-.4 6.1c0 .3.2.5.5.4l1.6-.4c.3-.1.6.2.5.5l-.5 2.5c-.1.3.2.6.5.5l1-.3c.3-.1.6.2.5.5l-.8 3.8c-.1.4.4.6.6.2l5-9.5c.2-.3-.1-.7-.5-.6l-1.7.3c-.3.1-.6-.2-.5-.5l1.1-3.9c.1-.3-.2-.6-.6-.5z"
            fill="#FFCA28"
          />
        </svg>
      );

    case 'vitest':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M3.5 6.5l8.5 14 8.5-14-4.2-2.2-4.3 7.5-4.3-7.5-4.2 2.2z"
            fill="#729B1B"
          />
          <path
            d="M12 11.8l3.5-6.2 2.8 1.5-6.3 10.6L5.7 7.1l2.8-1.5 3.5 6.2z"
            fill="#FCC72B"
          />
        </svg>
      );

    case 'gemini':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="geminiGrad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4285F4" />
              <stop offset="55%" stopColor="#9B72CB" />
              <stop offset="100%" stopColor="#D96570" />
            </linearGradient>
          </defs>
          <path
            d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10z"
            fill="url(#geminiGrad)"
          />
        </svg>
      );

    case 'claude':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z"
            fill="#D97757"
          />
        </svg>
      );

    case 'chatgpt':
      return (
        <svg viewBox="180.5 180.5 354.674 354.674" className={className} aria-hidden="true">
          <path
            d="M508.749 317.399c8.028-30.085.242-63.515-23.36-87.117-23.601-23.601-57.029-31.387-87.116-23.359-22.042-21.995-54.883-31.967-87.125-23.327-32.242 8.638-55.698 33.696-63.788 63.765-30.069 8.09-55.127 31.549-63.765 63.788-8.638 32.242 1.332 65.083 23.329 87.125-8.028 30.085-.241 63.515 23.36 87.117 23.601 23.601 57.029 31.388 87.117 23.359 22.041 21.995 54.885 31.967 87.124 23.329 32.242-8.638 55.698-33.695 63.788-63.764 30.07-8.091 55.127-31.549 63.765-63.789s-1.331-65.083-23.329-87.124zm-37.85-72.623c15.993 15.994 22.589 37.825 19.788 58.636l-75.11-43.366a10.23 10.23 0 0 0-10.232 0l-87.944 50.774v-33.294a6.59 6.59 0 0 1 3.275-5.689l66.968-38.663c26.534-14.821 60.702-10.951 83.257 11.602zm-113.062 66.368 40.438 23.347v46.694l-40.438 23.347-40.439-23.347v-46.694zm-93.061-41.451c.431-30.388 20.868-58.044 51.677-66.3 21.847-5.853 44.052-.649 60.674 12.18l-75.113 43.364a10.23 10.23 0 0 0-5.116 8.861v101.548l-28.833-16.647a6.59 6.59 0 0 1-3.289-5.682v-77.326zm-61.385 46.761c5.853-21.846 21.463-38.476 40.885-46.455v86.731c0 3.654 1.95 7.033 5.116 8.861l87.945 50.774-28.834 16.648a6.59 6.59 0 0 1-6.564.007l-66.968-38.663c-26.103-15.568-39.833-47.096-31.58-77.903M244.775 470.9c-15.994-15.994-22.589-37.825-19.789-58.636l75.11 43.366a10.24 10.24 0 0 0 10.232 0l87.945-50.774v33.293a6.59 6.59 0 0 1-3.276 5.69l-66.968 38.663c-26.534 14.82-60.702 10.95-83.257-11.602zm206.122-24.918c-.431 30.389-20.868 58.045-51.677 66.301-21.847 5.853-44.052.649-60.673-12.181l75.112-43.364a10.23 10.23 0 0 0 5.116-8.861V346.329l28.834 16.648a6.59 6.59 0 0 1 3.288 5.682v77.326zm61.385-46.761c-5.853 21.847-21.463 38.476-40.885 46.455v-86.73a10.23 10.23 0 0 0-5.116-8.861l-87.945-50.774 28.834-16.648a6.59 6.59 0 0 1 6.564-.008l66.968 38.663c26.103 15.569 39.834 47.097 31.58 77.903"
            fill="#10A37F"
          />
        </svg>
      );

    case 'antigravity':
      return (
        <svg viewBox="-0.5 -0.5 17 16" fill="none" className={className} aria-hidden="true">
          <mask
            id={`${uid}-ag-mask`}
            style={{ maskType: 'alpha' }}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="16"
            height="15"
          >
            <path
              d="M14.0777 13.984C14.945 14.6345 16.2458 14.2008 15.0533 13.0084C11.476 9.53949 12.2349 0 7.79033 0C3.34579 0 4.10461 9.53949 0.527295 13.0084C-0.773543 14.3092 0.635692 14.6345 1.50293 13.984C4.86344 11.7076 4.64663 7.69664 7.79033 7.69664C10.934 7.69664 10.7172 11.7076 14.0777 13.984Z"
              fill="black"
            />
          </mask>
          <g mask={`url(#${uid}-ag-mask)`}>
            <g filter={`url(#${uid}-ag-f0)`}>
              <path
                d="M-0.658907 -3.2306C-0.922679 -0.906781 1.07986 1.22861 3.81388 1.53894C6.54791 1.84927 8.97811 0.217009 9.24188 -2.10681C9.50565 -4.43063 7.50312 -6.56602 4.76909 -6.87635C2.03506 -7.18667 -0.395135 -5.55442 -0.658907 -3.2306Z"
                fill="#FFE432"
              />
            </g>
            <g filter={`url(#${uid}-ag-f1)`}>
              <path
                d="M9.88233 4.36642C10.5673 7.31568 13.566 9.13902 16.5801 8.43896C19.5942 7.73891 21.4823 4.78056 20.7973 1.83131C20.1123 -1.11795 17.1136 -2.94128 14.0995 -2.24123C11.0854 -1.54118 9.19733 1.41717 9.88233 4.36642Z"
                fill="#FC413D"
              />
            </g>
            <g filter={`url(#${uid}-ag-f2)`}>
              <path
                d="M-8.05291 6.34512C-7.18736 9.38883 -3.28925 10.9473 0.653774 9.82598C4.5968 8.7047 7.09158 5.32829 6.22603 2.28458C5.36048 -0.759142 1.46236 -2.31758 -2.48066 -1.19629C-6.42368 -0.0750048 -8.91846 3.3014 -8.05291 6.34512Z"
                fill="#00B95C"
              />
            </g>
            <g filter={`url(#${uid}-ag-f3)`}>
              <path
                d="M-8.05291 6.34512C-7.18736 9.38883 -3.28925 10.9473 0.653774 9.82598C4.5968 8.7047 7.09158 5.32829 6.22603 2.28458C5.36048 -0.759142 1.46236 -2.31758 -2.48066 -1.19629C-6.42368 -0.0750048 -8.91846 3.3014 -8.05291 6.34512Z"
                fill="#00B95C"
              />
            </g>
            <g filter={`url(#${uid}-ag-f4)`}>
              <path
                d="M-4.92402 8.86746C-2.75421 11.0837 0.982691 10.9438 3.42257 8.55507C5.86246 6.1663 6.08139 2.43321 3.91158 0.216963C1.74177 -1.99928 -1.99513 -1.85942 -4.43501 0.529349C-6.87489 2.91812 -7.09383 6.65122 -4.92402 8.86746Z"
                fill="#00B95C"
              />
            </g>
            <g filter={`url(#${uid}-ag-f5)`}>
              <path
                d="M6.42819 17.2263C7.10197 20.1273 9.91278 21.953 12.7063 21.3042C15.4998 20.6553 17.2182 17.7777 16.5444 14.8767C15.8707 11.9757 13.0599 10.15 10.2663 10.7988C7.47281 11.4477 5.75441 14.3253 6.42819 17.2263Z"
                fill="#3186FF"
              />
            </g>
            <g filter={`url(#${uid}-ag-f6)`}>
              <path
                d="M1.66508 -5.94539C0.254213 -2.80254 1.7978 0.951609 5.11277 2.43973C8.42774 3.92785 12.2588 2.58642 13.6696 -0.556431C15.0805 -3.69928 13.5369 -7.45343 10.222 -8.94155C6.90699 -10.4297 3.07594 -9.08824 1.66508 -5.94539Z"
                fill="#FBBC04"
              />
            </g>
            <g filter={`url(#${uid}-ag-f7)`}>
              <path
                d="M-2.11428 24.3903C-5.52984 23.0496 0.307266 12.0177 1.75874 8.32038C3.21024 4.62304 7.15576 2.71272 10.5713 4.05357C13.9869 5.39442 18.0354 12.7796 16.5838 16.477C15.1323 20.1743 1.30129 25.7311 -2.11428 24.3903Z"
                fill="#3186FF"
              />
            </g>
            <g filter={`url(#${uid}-ag-f8)`}>
              <path
                d="M18.5814 10.6598C17.6669 11.727 15.2806 11.1828 13.2514 9.44417C11.2222 7.70556 10.3185 5.43097 11.2329 4.3637C12.1473 3.29646 14.5336 3.84069 16.5628 5.57928C18.592 7.31789 19.4958 9.59249 18.5814 10.6598Z"
                fill="#749BFF"
              />
            </g>
            <g filter={`url(#${uid}-ag-f9)`}>
              <path
                d="M11.7552 5.22715C15.5162 7.77124 19.8471 7.93838 21.4286 5.60045C23.0101 3.26253 21.2433 -0.695128 17.4823 -3.23922C13.7213 -5.78331 9.39044 -5.95044 7.80896 -3.61252C6.22747 -1.27459 7.99428 2.68306 11.7552 5.22715Z"
                fill="#FC413D"
              />
            </g>
            <g filter={`url(#${uid}-ag-f10)`}>
              <path
                d="M-0.592149 1.08896C-1.5239 3.33663 -1.21959 5.59799 0.0875457 6.13985C1.39468 6.68171 3.20966 5.29888 4.14141 3.05121C5.07316 0.803541 4.76885 -1.45782 3.46171 -1.99968C2.15458 -2.54154 0.339602 -1.15871 -0.592149 1.08896Z"
                fill="#FFEE48"
              />
            </g>
          </g>
          <defs>
            <filter id={`${uid}-ag-f0`} x="-2.12817" y="-8.35998" width="12.8393" height="11.383" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="0.722959" />
            </filter>
            <filter id={`${uid}-ag-f1`} x="2.75168" y="-9.38089" width="25.1763" height="24.96" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="3.49513" />
            </filter>
            <filter id={`${uid}-ag-f2`} x="-14.1669" y="-7.50196" width="26.5068" height="23.6338" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="2.97119" />
            </filter>
            <filter id={`${uid}-ag-f3`} x="-14.1669" y="-7.50196" width="26.5068" height="23.6338" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="2.97119" />
            </filter>
            <filter id={`${uid}-ag-f4`} x="-12.3607" y="-7.29981" width="23.709" height="23.6846" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="2.97119" />
            </filter>
            <filter id={`${uid}-ag-f5`} x="0.634962" y="5.02095" width="21.7027" height="22.0616" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="2.82351" />
            </filter>
            <filter id={`${uid}-ag-f6`} x="-3.97547" y="-14.6666" width="23.2857" height="22.8313" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="2.5589" />
            </filter>
            <filter id={`${uid}-ag-f7`} x="-7.7407" y="-0.945408" width="29.1982" height="30.1105" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="2.2852" />
            </filter>
            <filter id={`${uid}-ag-f8`} x="6.78641" y="-0.27231" width="16.2415" height="15.5681" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="2.04485" />
            </filter>
            <filter id={`${uid}-ag-f9`} x="3.77526" y="-8.71693" width="21.687" height="19.4212" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="1.72712" />
            </filter>
            <filter id={`${uid}-ag-f10`} x="-5.40727" y="-6.39238" width="14.3639" height="16.9254" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
              <feGaussianBlur stdDeviation="2.1376" />
            </filter>
          </defs>
        </svg>
      );

    case 'scikit-learn':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="10.2" cy="12" r="7" fill="#F7931E" opacity="0.92" />
          <circle cx="15.2" cy="13.2" r="5.5" fill="#3499CD" opacity="0.92" />
          <circle cx="11.2" cy="12.5" r="2.1" fill="#FFFFFF" />
        </svg>
      );

    case 'git':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect
            x="4.5"
            y="4.5"
            width="15"
            height="15"
            rx="2.5"
            transform="rotate(45 12 12)"
            fill="#F05032"
          />
          <circle cx="9.6" cy="9.6" r="1.4" fill="#FFFFFF" />
          <circle cx="14.4" cy="12" r="1.4" fill="#FFFFFF" />
          <circle cx="9.6" cy="14.6" r="1.4" fill="#FFFFFF" />
          <path
            d="M9.6 7.5v7.1M9.6 9.6l4.8 2.4"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
  }
};
