import React from 'react';

const DiamondIcon = ({ color = 'currentColor' }) => (
  <g>
    <path
      d="M12 2 L20 9 L12 20 L4 9 Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <circle cx="12" cy="8" r="1" fill={color} opacity="0.6" />
    <circle cx="9" cy="7" r="0.5" fill={color} opacity="0.4" />
    <circle cx="15" cy="7" r="0.5" fill={color} opacity="0.4" />
  </g>
);

export default DiamondIcon;
