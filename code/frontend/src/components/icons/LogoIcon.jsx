import React from 'react';

const LogoIcon = ({ color = 'currentColor' }) => (
  <g>
    {/* Scissors handles */}
    <circle cx="6" cy="18" r="2.5" stroke={color} strokeWidth="2" fill="none" />
    <circle cx="18" cy="18" r="2.5" stroke={color} strokeWidth="2" fill="none" opacity="0.6" />
    {/* Scissors blades */}
    <path
      d="M7 16 L12 6 L12 14 L17 6"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    {/* Hair strands */}
    <path
      d="M8 4 Q 9 2, 11 3 Q 12 4, 12 6"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      fill="none"
      opacity="0.7"
    />
    <path
      d="M16 4 Q 17 2, 19 3 Q 20 4, 20 6"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      fill="none"
      opacity="0.7"
    />
  </g>
);

export default LogoIcon;
