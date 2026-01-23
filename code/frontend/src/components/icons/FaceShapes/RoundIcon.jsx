import React from 'react';

const RoundIcon = ({ color = 'currentColor' }) => (
  <g>
    <circle cx="12" cy="12" r="8" stroke={color} strokeWidth="2" fill="none" />
    <circle cx="12" cy="9" r="1" fill={color} opacity="0.8" />
    <circle cx="9" cy="8" r="1" fill={color} opacity="0.4" />
    <circle cx="15" cy="8" r="1" fill={color} opacity="0.4" />
  </g>
);

export default RoundIcon;
