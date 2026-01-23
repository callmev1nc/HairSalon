import React from 'react';

const CheckmarkIcon = ({ color = 'currentColor' }) => (
  <g>
    <polyline
      points="20 6 9 17 4 17"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </g>
);

export default CheckmarkIcon;
