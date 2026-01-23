import React from 'react';

const SparkleIcon = ({ color = 'currentColor' }) => (
  <g>
    <path
      d="M12 2l2.4 7.2h7.6l-6 4.8 2.4 7.2L12 22l-6.4-3.2 2.4-7.2-6-4.8 7.6-7.2H9.6L12 2z"
      fill={color}
      opacity="0.3"
    />
    <path
      d="M12 6l1.5 4.5h4.7l-3.8 3 1.5 4.5L12 17l-3.9-1.5 1.5-4.5-3.8-3h4.7L12 6z"
      fill={color}
    />
  </g>
);

export default SparkleIcon;
