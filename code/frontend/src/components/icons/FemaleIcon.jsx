import React from 'react';

const FemaleIcon = ({ color = 'currentColor' }) => (
  <g>
    {/* Head */}
    <circle cx="12" cy="6" r="4" stroke={color} strokeWidth="2" fill="none" />
    {/* Body with dress shape */}
    <path
      d="M12 10v8 M8 18c-2 2-2 5 0 7h8c2-2 2-5 0-7"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    {/* Shoulders */}
    <path
      d="M8 12l1-2M16 12l-1-2"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);

export default FemaleIcon;
