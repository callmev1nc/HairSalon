import React from 'react';

const WarningIcon = ({ color = 'currentColor' }) => (
  <g>
    <path
      d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <line x1="12" y1="9" x2="12" y2="13" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <line x1="12" y1="15" x2="12.01" y2="15" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </g>
);

export default WarningIcon;
