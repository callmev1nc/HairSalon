import React from 'react';
import LogoIcon from './LogoIcon';
import MaleIcon from './MaleIcon';
import FemaleIcon from './FemaleIcon';
import HaircutMaleIcon from './HaircutMaleIcon';
import HaircutFemaleIcon from './HaircutFemaleIcon';
import CelebrationIcon from './CelebrationIcon';
import StarIcon from './StarIcon';
import StarFilledIcon from './StarFilledIcon';
import WarningIcon from './WarningIcon';
import CheckmarkIcon from './CheckmarkIcon';
import CloseIcon from './CloseIcon';
import RefreshIcon from './RefreshIcon';
import SliderIcon from './SliderIcon';
import SparkleIcon from './SparkleIcon';
import UserIcon from './UserIcon';
import MicrophoneIcon from './MicrophoneIcon';
import RoundIcon from './FaceShapes/RoundIcon';
import OvalIcon from './FaceShapes/OvalIcon';
import SquareIcon from './FaceShapes/SquareIcon';
import HeartIcon from './FaceShapes/HeartIcon';
import DiamondIcon from './FaceShapes/DiamondIcon';

const Icon = ({ name, size = 24, color = 'currentColor', className = '', style = {}, ...props }) => {
  // Map icon names to their components
  const icons = {
    'logo': LogoIcon,
    'male': MaleIcon,
    'female': FemaleIcon,
    'haircutMale': HaircutMaleIcon,
    'haircutFemale': HaircutFemaleIcon,
    'celebration': CelebrationIcon,
    'star': StarIcon,
    'starFilled': StarFilledIcon,
    'warning': WarningIcon,
    'checkmark': CheckmarkIcon,
    'close': CloseIcon,
    'refresh': RefreshIcon,
    'slider': SliderIcon,
    'sparkle': SparkleIcon,
    'user': UserIcon,
    'microphone': MicrophoneIcon,
    'round': RoundIcon,
    'oval': OvalIcon,
    'square': SquareIcon,
    'heart': HeartIcon,
    'diamond': DiamondIcon,
  };

  const IconComponent = icons[name];

  if (!IconComponent) {
    console.warn(`Icon "${name}" not found`);
    return null;
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      {...props}
    >
      <IconComponent color={color} />
    </svg>
  );
};

export default Icon;
