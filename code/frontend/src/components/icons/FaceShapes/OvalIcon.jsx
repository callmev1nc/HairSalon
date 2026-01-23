import React from 'react';

const OvalIcon = ({ color = 'currentColor' }) => (
  <g>
    <ellipse cx="12" cy="12" rx="7" ry="9" stroke={color} strokeWidth="2" fill="none" />
    <ellipse cx="12" cy="9" rx="2.5" ry="1.5" fill={color} opacity="0.6" />
    <ellipse cx="8" cy="11" rx="1" ry="1.5" fill={color} opacity="0.4" />
    <ellipse cx="16" cy="11" rx="1" ry="1.5" fill={color} opacity="0.4" />
  </g>
);

export default OvalIcon;
