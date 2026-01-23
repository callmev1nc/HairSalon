import React from 'react';

const MaleIcon = ({ color = 'currentColor' }) => (
  <g>
    {/* Head */}
    <circle cx="12" cy="7" r="4" stroke={color} strokeWidth="2" fill="none" />
    {/* Body */}
    <path
      d="M12 13v5M8 18h8"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Shoulders */}
    <path
      d="M7 13l2-3M17 13l-2-3"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);

export default MaleIcon;
