import React from 'react';

const MicrophoneIcon = ({ color = 'currentColor' }) => (
  <g>
    {/* Microphone body - outer rounded rectangle */}
    <path
      d="M12 2c-2.21 0-4 1.79-4 4v6c0 2.21 1.79 4 4 4s4-1.79 4-4V6c0-2.21-1.79-4-4-4zm0 2c1.1 0 2 .9 2 2v6c0 1.1-.9 2-2 2s-2-.9-2-2V6c0-1.1.9-2 2-2z"
      fill={color}
      opacity="0.3"
    />
    {/* Microphone stand/holder - bottom part */}
    <path
      d="M12 18c-3.31 0-6-2.69-6-6H4c0 4.08 3.05 7.44 7 7.94V22h2v-2.06c3.95-.5 7-3.86 7-7.94h-2c0 3.31-2.69 6-6 6z"
      fill={color}
      opacity="0.3"
    />
    {/* Microphone body - main inner shape */}
    <path
      d="M12 4c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2s2-.9 2-2V6c0-1.1-.9-2-2-2z"
      fill={color}
    />
    {/* Microphone stand - main stroke */}
    <path
      d="M12 18c3.31 0 6-2.69 6-6h-2c0 2.21-1.79 4-4 4s-4-1.79-4-4H6c0 3.31 2.69 6 6 6z"
      fill={color}
    />
  </g>
);

export default MicrophoneIcon;
