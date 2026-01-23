import React from 'react';

const UserIcon = ({ color = 'currentColor' }) => (
  <g>
    {/* Head */}
    <circle cx="12" cy="7" r="4" stroke={color} strokeWidth="2" fill="none" />
    {/* Body */}
    <path
      d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </g>
);

export default UserIcon;
