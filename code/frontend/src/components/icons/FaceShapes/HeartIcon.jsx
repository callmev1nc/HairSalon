import React from 'react';

const HeartIcon = ({ color = 'currentColor' }) => (
  <g>
    <path
      d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 5.5 12c0 6.07-5 10-5 10 0 5.5-3.5 8.5-5.5 1.5-3 5.5-8.5 8.5-1.5 3 5.5 8.5-5.5"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <circle cx="12" cy="10" r="1" fill={color} opacity="0.6" />
    <circle cx="8" cy="9" r="0.5" fill={color} opacity="0.4" />
    <circle cx="16" cy="9" r="0.5" fill={color} opacity="0.4" />
  </g>
);

export default HeartIcon;
