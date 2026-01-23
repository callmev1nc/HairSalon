import React from 'react';

const SquareIcon = ({ color = 'currentColor' }) => (
  <g>
    <rect x="4" y="4" width="16" height="16" rx="3" stroke={color} strokeWidth="2" fill="none" />
    <rect x="9" y="8" width="6" height="3" rx="1.5" fill={color} opacity="0.6" />
    <rect x="6" y="11" width="2" height="2" fill={color} opacity="0.4" />
    <rect x="16" y="11" width="2" height="2" fill={color} opacity="0.4" />
  </g>
);

export default SquareIcon;
