import React from 'react';

const FemaleIcon = ({ color = 'currentColor' }) => (
  <g>
    {/* Head */}
    <circle cx="12" cy="6" r="4" stroke={color} strokeWidth="2" fill="none" />
    {/* Body with dress shape */}
    <path
      d="M12 12v8M6 18c0-2 2-5 2-6 2 1 1 5 1 6-1"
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
