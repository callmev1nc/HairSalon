import React from 'react';

const HaircutMaleIcon = ({ color = 'currentColor' }) => (
  <g>
    {/* Head silhouette */}
    <circle cx="12" cy="8" r="5" stroke={color} strokeWidth="2" fill="none" />
    {/* Hair on top - left side */}
    <path
      d="M7 5 Q 8 3, 9 3 T 11 5"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
    />
    {/* Hair on top - right side */}
    <path
      d="M12 5 Q 13 3, 14 3 T 16 5"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
      opacity="0.7"
    />
    {/* Scissors */}
    <path
      d="M8 18l4-4 4 4"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </g>
);

export default HaircutMaleIcon;
