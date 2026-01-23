import React from 'react';

const CelebrationIcon = ({ color = 'currentColor' }) => (
  <g>
    {/* Confetti pieces */}
    <rect x="4" y="8" width="3" height="3" rx="0.5" fill={color} opacity="0.9" transform="rotate(-15 5.5 9.5)" />
    <rect x="17" y="6" width="3" height="3" rx="0.5" fill={color} opacity="0.8" transform="rotate(20 18.5 7.5)" />
    <rect x="8" y="18" width="3" height="3" rx="0.5" fill={color} opacity="0.7" transform="rotate(10 9.5 19.5)" />
    <rect x="13" y="15" width="3" height="3" rx="0.5" fill={color} opacity="0.85" transform="rotate(-25 14.5 16.5)" />
    {/* Party horn/trumpet */}
    <path
      d="M12 3v6M12 9l3-2 2M12 9l-3 2"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M12 9l5 3v4l-5 2"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </g>
);

export default CelebrationIcon;
