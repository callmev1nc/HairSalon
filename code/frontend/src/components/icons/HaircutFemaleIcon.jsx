import React from 'react';

const HaircutFemaleIcon = ({ color = 'currentColor' }) => (
  <g>
    {/* Head silhouette */}
    <circle cx="12" cy="7" r="5" stroke={color} strokeWidth="2" fill="none" />
    {/* Long hair left */}
    <path
      d="M7 7 Q 6 10, 7 13"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
    />
    {/* Long hair right */}
    <path
      d="M17 7 Q 18 10, 17 13"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
    />
    {/* Hair strands left */}
    <path
      d="M8 12 Q 8 14, 9 16"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
      opacity="0.8"
    />
    {/* Hair strands right */}
    <path
      d="M16 12 Q 16 14, 15 16"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
      opacity="0.8"
    />
    {/* Scissors */}
    <path
      d="M10 18l2-2 2 2"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </g>
);

export default HaircutFemaleIcon;
