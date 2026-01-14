/**
 * Generate Professional Hairstyle SVG Illustrations
 *
 * This script creates 32 professional SVG files with actual hair graphics
 * replacing the emoji-based placeholders.
 *
 * Usage: node generate-hairstyle-svgs.js
 */

const fs = require('fs');
const path = require('path');

// Base SVG template
function createBaseSVG() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <defs>
    <linearGradient id="skinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#f5dcc3"/>
      <stop offset="100%" style="stop-color:#e8c4a8"/>
    </linearGradient>
    <linearGradient id="hairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#4a3728"/>
      <stop offset="50%" style="stop-color:#3d2b1f"/>
      <stop offset="100%" style="stop-color:#2c1f16"/>
    </linearGradient>
  </defs>

  <circle cx="100" cy="100" r="95" fill="#ffffff" stroke="#e0e0e0" stroke-width="2"/>
  <ellipse cx="100" cy="130" rx="42" ry="50" fill="url(#skinGrad)"/>
  <rect x="88" y="165" width="24" height="25" fill="url(#skinGrad)"/>
`;
}

// Hairstyle definitions
const hairstyles = {
    male: [
        {
            name: 'fade',
            hair: `
  <!-- Fade: Short sides, longer top -->
  <ellipse cx="62" cy="115" rx="15" ry="30" fill="url(#hairGrad)" opacity="0.3"/>
  <ellipse cx="138" cy="115" rx="15" ry="30" fill="url(#hairGrad)" opacity="0.3"/>
  <ellipse cx="100" cy="78" rx="50" ry="35" fill="url(#hairGrad)"/>
  <path d="M 60 75 Q 70 65 80 70 Q 90 60 100 65 Q 110 60 120 70 Q 130 65 140 75" fill="url(#hairGrad)" opacity="0.9"/>
  <line x1="58" y1="100" x2="65" y2="130" stroke="#2c1f16" stroke-width="1" opacity="0.2"/>
  <line x1="142" y1="100" x2="135" y2="130" stroke="#2c1f16" stroke-width="1" opacity="0.2"/>`
        },
        {
            name: 'undercut',
            hair: `
  <!-- Undercut: Disconnected sides -->
  <ellipse cx="58" cy="115" rx="12" ry="25" fill="url(#hairGrad)" opacity="0.25"/>
  <ellipse cx="142" cy="115" rx="12" ry="25" fill="url(#hairGrad)" opacity="0.25"/>
  <ellipse cx="100" cy="70" rx="55" ry="40" fill="url(#hairGrad)"/>
  <path d="M 55 75 Q 70 60 85 65 Q 95 55 100 60 Q 105 55 115 65 Q 130 60 145 75" fill="url(#hairGrad)" opacity="0.95"/>
  <line x1="55" y1="95" x2="50" y2="130" stroke="#e8c4a8" stroke-width="2"/>
  <line x1="145" y1="95" x2="150" y2="130" stroke="#e8c4a8" stroke-width="2"/>`
        },
        {
            name: 'pompadour',
            hair: `
  <!-- Pompadour: High volume on top -->
  <ellipse cx="100" cy="85" rx="70" ry="55" fill="url(#hairGrad)" opacity="0.9"/>
  <ellipse cx="100" cy="55" rx="45" ry="35" fill="url(#hairGrad)"/>
  <path d="M 60 80 Q 80 50 100 45 Q 120 50 140 80" fill="url(#hairGrad)" stroke="#2c1f16" stroke-width="2" opacity="0.8"/>
  <ellipse cx="70" cy="120" rx="18" ry="35" fill="url(#hairGrad)" opacity="0.6"/>
  <ellipse cx="130" cy="120" rx="18" ry="35" fill="url(#hairGrad)" opacity="0.6"/>`
        },
        {
            name: 'crew',
            hair: `
  <!-- Crew Cut: Short all over -->
  <ellipse cx="100" cy="95" rx="52" ry="40" fill="url(#hairGrad)"/>
  <ellipse cx="100" cy="88" rx="48" ry="32" fill="url(#hairGrad)"/>
  <ellipse cx="65" cy="105" rx="15" ry="30" fill="url(#hairGrad)" opacity="0.8"/>
  <ellipse cx="135" cy="105" rx="15" ry="30" fill="url(#hairGrad)" opacity="0.8"/>
  <path d="M 70 85 Q 85 78 100 80 Q 115 78 130 85" stroke="#2c1f16" stroke-width="2" fill="none" opacity="0.3"/>`
        },
        {
            name: 'quiff',
            hair: `
  <!-- Quiff: Textured front with height -->
  <ellipse cx="100" cy="95" rx="55" ry="42" fill="url(#hairGrad)"/>
  <path d="M 70 90 Q 85 65 100 60 Q 115 65 130 90" fill="url(#hairGrad)" stroke="#3d2b1f" stroke-width="3"/>
  <ellipse cx="62" cy="110" rx="16" ry="32" fill="url(#hairGrad)" opacity="0.7"/>
  <ellipse cx="138" cy="110" rx="16" ry="32" fill="url(#hairGrad)" opacity="0.7"/>
  <path d="M 80 80 L 85 95" stroke="#2c1f16" stroke-width="2" opacity="0.4"/>
  <path d="M 100 75 L 100 92" stroke="#2c1f16" stroke-width="2" opacity="0.4"/>
  <path d="M 120 80 L 115 95" stroke="#2c1f16" stroke-width="2" opacity="0.4"/>`
        },
        {
            name: 'buzz',
            hair: `
  <!-- Buzz Cut: Ultra short -->
  <ellipse cx="100" cy="95" rx="50" ry="38" fill="url(#hairGrad)" opacity="0.95"/>
  <ellipse cx="100" cy="92" rx="47" ry="34" fill="url(#hairGrad)"/>
  <circle cx="70" cy="100" r="3" fill="#2c1f16" opacity="0.3"/>
  <circle cx="85" cy="95" r="3" fill="#2c1f16" opacity="0.3"/>
  <circle cx="100" cy="92" r="3" fill="#2c1f16" opacity="0.3"/>
  <circle cx="115" cy="95" r="3" fill="#2c1f16" opacity="0.3"/>
  <circle cx="130" cy="100" r="3" fill="#2c1f16" opacity="0.3"/>`
        },
        {
            name: 'sidepart',
            hair: `
  <!-- Side Part: Defined part line -->
  <ellipse cx="100" cy="82" rx="58" ry="42" fill="url(#hairGrad)"/>
  <path d="M 80 75 Q 75 95 75 120" stroke="url(#hairGrad)" stroke-width="18" fill="none" opacity="0.85"/>
  <path d="M 85 73 Q 100 88 115 125" stroke="url(#hairGrad)" stroke-width="20" fill="none" opacity="0.85"/>
  <line x1="80" y1="65" x2="77" y2="110" stroke="#2c1f16" stroke-width="2" opacity="0.4"/>
  <ellipse cx="65" cy="95" rx="18" ry="32" fill="url(#hairGrad)" opacity="0.75"/>
  <ellipse cx="135" cy="95" rx="18" ry="32" fill="url(#hairGrad)" opacity="0.7"/>`
        },
        {
            name: 'fauxhawk',
            hair: `
  <!-- Faux Hawk: Central strip -->
  <ellipse cx="100" cy="90" rx="72" ry="50" fill="url(#hairGrad)" opacity="0.8"/>
  <ellipse cx="50" cy="100" rx="28" ry="35" fill="url(#hairGrad)" opacity="0.5"/>
  <ellipse cx="150" cy="100" rx="28" ry="35" fill="url(#hairGrad)" opacity="0.5"/>
  <path d="M 90 65 Q 100 45 110 65" stroke="url(#hairGrad)" stroke-width="22" fill="url(#hairGrad)"/>
  <ellipse cx="100" cy="60" rx="16" ry="14" fill="url(#hairGrad)"/>
  <line x1="88" y1="80" x2="88" y2="125" stroke="#2c1f16" stroke-width="1" opacity="0.3"/>
  <line x1="112" y1="80" x2="112" y2="125" stroke="#2c1f16" stroke-width="1" opacity="0.3"/>`
        },
        {
            name: 'ivyleague',
            hair: `
  <!-- Ivy League: Preppy longer cut -->
  <ellipse cx="100" cy="82" rx="60" ry="43" fill="url(#hairGrad)"/>
  <ellipse cx="100" cy="78" rx="55" ry="36" fill="url(#hairGrad)"/>
  <path d="M 75 65 Q 85 55 100 58 Q 115 55 125 65" stroke="url(#hairGrad)" stroke-width="12" fill="url(#hairGrad)" opacity="0.9"/>
  <ellipse cx="60" cy="95" rx="20" ry="35" fill="url(#hairGrad)" opacity="0.8"/>
  <ellipse cx="140" cy="95" rx="20" ry="35" fill="url(#hairGrad)" opacity="0.8"/>`
        },
        {
            name: 'slickback',
            hair: `
  <!-- Slick Back: All hair combed back -->
  <ellipse cx="100" cy="78" rx="65" ry="48" fill="url(#hairGrad)" opacity="0.9"/>
  <path d="M 65 72 Q 75 92 55 135" stroke="url(#hairGrad)" stroke-width="20" fill="none" opacity="0.9"/>
  <path d="M 85 68 Q 90 93 75 140" stroke="url(#hairGrad)" stroke-width="22" fill="none" opacity="0.9"/>
  <path d="M 100 65 L 100 145" stroke="url(#hairGrad)" stroke-width="24" fill="none" opacity="0.9"/>
  <path d="M 115 68 Q 110 93 125 140" stroke="url(#hairGrad)" stroke-width="22" fill="none" opacity="0.9"/>
  <path d="M 135 72 Q 125 92 145 135" stroke="url(#hairGrad)" stroke-width="20" fill="none" opacity="0.9"/>
  <ellipse cx="100" cy="68" rx="45" ry="32" fill="url(#hairGrad)"/>`
        },
        {
            name: 'hightight',
            hair: `
  <!-- High and Tight: Military style -->
  <ellipse cx="100" cy="88" rx="58" ry="42" fill="url(#hairGrad)" opacity="0.85"/>
  <ellipse cx="45" cy="100" rx="22" ry="35" fill="url(#hairGrad)" opacity="0.45"/>
  <ellipse cx="155" cy="100" rx="22" ry="35" fill="url(#hairGrad)" opacity="0.45"/>
  <ellipse cx="100" cy="105" rx="45" ry="18" fill="url(#hairGrad)" opacity="0.5"/>
  <ellipse cx="100" cy="70" rx="42" ry="30" fill="url(#hairGrad)"/>
  <path d="M 55 75 Q 50 90 55 110" stroke="#2c1f16" stroke-width="2" opacity="0.4"/>
  <path d="M 145 75 Q 150 90 145 110" stroke="#2c1f16" stroke-width="2" opacity="0.4"/>`
        },
        {
            name: 'frenchcrop',
            hair: `
  <!-- French Crop: Short with fringe -->
  <ellipse cx="100" cy="85" rx="60" ry="45" fill="url(#hairGrad)" opacity="0.9"/>
  <ellipse cx="100" cy="82" rx="55" ry="38" fill="url(#hairGrad)"/>
  <path d="M 70 70 Q 80 62 95 68 Q 107 64 120 70 Q 130 78 125 88" stroke="url(#hairGrad)" stroke-width="14" fill="url(#hairGrad)" opacity="0.95"/>
  <ellipse cx="62" cy="105" rx="18" ry="33" fill="url(#hairGrad)" opacity="0.8"/>
  <ellipse cx="138" cy="105" rx="18" ry="33" fill="url(#hairGrad)" opacity="0.8"/>
  <path d="M 78 72 L 82 85" stroke="#2c1f16" stroke-width="1.5" opacity="0.3"/>
  <path d="M 100 68 L 100 82" stroke="#2c1f16" stroke-width="1.5" opacity="0.3"/>
  <path d="M 122 72 L 118 85" stroke="#2c1f16" stroke-width="1.5" opacity="0.3"/>`
        },
        {
            name: 'taper',
            hair: `
  <!-- Taper: Gradual fade -->
  <ellipse cx="100" cy="83" rx="62" ry="46" fill="url(#hairGrad)" opacity="0.88"/>
  <ellipse cx="50" cy="95" rx="25" ry="38" fill="url(#hairGrad)" opacity="0.65"/>
  <ellipse cx="150" cy="95" rx="25" ry="38" fill="url(#hairGrad)" opacity="0.65"/>
  <ellipse cx="100" cy="72" rx="50" ry="35" fill="url(#hairGrad)"/>
  <path d="M 52 85 Q 55 100 55 115" stroke="#2c1f16" stroke-width="1" opacity="0.25"/>
  <path d="M 148 85 Q 145 100 145 115" stroke="#2c1f16" stroke-width="1" opacity="0.25"/>
  <path d="M 58 82 Q 60 98 58 118" stroke="#2c1f16" stroke-width="1" opacity="0.2"/>
  <path d="M 142 82 Q 140 98 142 118" stroke="#2c1f16" stroke-width="1" opacity="0.2"/>`
        },
        {
            name: 'combover',
            hair: `
  <!-- Comb Over: Side to side -->
  <ellipse cx="100" cy="80" rx="65" ry="47" fill="url(#hairGrad)" opacity="0.9"/>
  <ellipse cx="60" cy="85" rx="28" ry="38" fill="url(#hairGrad)" opacity="0.75"/>
  <path d="M 65 68 Q 85 88 70 128" stroke="url(#hairGrad)" stroke-width="16" fill="none" opacity="0.9"/>
  <path d="M 82 65 Q 100 88 85 135" stroke="url(#hairGrad)" stroke-width="18" fill="none" opacity="0.9"/>
  <path d="M 100 63 Q 115 88 105 140" stroke="url(#hairGrad)" stroke-width="20" fill="none" opacity="0.9"/>
  <path d="M 118 65 Q 135 88 120 135" stroke="url(#hairGrad)" stroke-width="18" fill="none" opacity="0.9"/>
  <path d="M 135 68 Q 145 88 135 128" stroke="url(#hairGrad)" stroke-width="16" fill="none" opacity="0.9"/>
  <ellipse cx="95" cy="70" rx="48" ry="32" fill="url(#hairGrad)"/>
  <line x1="60" y1="72" x2="58" y2="105" stroke="#2c1f16" stroke-width="1.5" opacity="0.3"/>`
        },
        {
            name: 'mohawk',
            hair: `
  <!-- Mohawk: Bold central strip -->
  <ellipse cx="100" cy="90" rx="72" ry="50" fill="url(#hairGrad)" opacity="0.25"/>
  <ellipse cx="40" cy="100" rx="30" ry="42" fill="url(#hairGrad)" opacity="0.2"/>
  <ellipse cx="160" cy="100" rx="30" ry="42" fill="url(#hairGrad)" opacity="0.2"/>
  <ellipse cx="100" cy="115" rx="48" ry="18" fill="url(#hairGrad)" opacity="0.2"/>
  <path d="M 100 35 L 100 135" stroke="url(#hairGrad)" stroke-width="30" fill="url(#hairGrad)" opacity="0.95"/>
  <ellipse cx="100" cy="38" rx="18" ry="16" fill="url(#hairGrad)"/>
  <ellipse cx="100" cy="32" rx="10" ry="10" fill="url(#hairGrad)"/>
  <line x1="88" y1="45" x2="85" y2="130" stroke="#2c1f16" stroke-width="2" opacity="0.4"/>
  <line x1="112" y1="45" x2="115" y2="130" stroke="#2c1f16" stroke-width="2" opacity="0.4"/>`
        }
    ],
    female: [
        {
            name: 'layers',
            hair: `
  <!-- Long Layers -->
  <ellipse cx="100" cy="100" rx="95" ry="115" fill="url(#hairGrad)" opacity="0.85"/>
  <ellipse cx="55" cy="110" rx="40" ry="70" fill="url(#hairGrad)" opacity="0.88"/>
  <ellipse cx="145" cy="110" rx="40" ry="70" fill="url(#hairGrad)" opacity="0.88"/>
  <ellipse cx="80" cy="155" rx="42" ry="55" fill="url(#hairGrad)" opacity="0.88"/>
  <ellipse cx="120" cy="155" rx="42" ry="55" fill="url(#hairGrad)" opacity="0.88"/>
  <ellipse cx="100" cy="60" rx="70" ry="45" fill="url(#hairGrad)"/>
  <path d="M 65 90 Q 75 105 70 135" stroke="#2c1f16" stroke-width="1" opacity="0.25"/>
  <path d="M 135 90 Q 125 105 130 135" stroke="#2c1f16" stroke-width="1" opacity="0.25"/>`
        },
        {
            name: 'bob',
            hair: `
  <!-- Bob Cut: Chin length -->
  <ellipse cx="100" cy="95" rx="80" ry="88" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 45 75 Q 40 100 50 140" stroke="url(#hairGrad)" stroke-width="22" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 70 70 Q 65 100 75 155" stroke="url(#hairGrad)" stroke-width="24" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 100 68 Q 95 105 100 160" stroke="url(#hairGrad)" stroke-width="26" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 130 70 Q 135 100 125 155" stroke="url(#hairGrad)" stroke-width="24" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 155 75 Q 160 100 150 140" stroke="url(#hairGrad)" stroke-width="22" fill="url(#hairGrad)" opacity="0.88"/>
  <ellipse cx="100" cy="62" rx="58" ry="35" fill="url(#hairGrad)"/>`
        },
        {
            name: 'pixie',
            hair: `
  <!-- Pixie Cut: Short and playful -->
  <ellipse cx="100" cy="88" rx="72" ry="55" fill="url(#hairGrad)" opacity="0.9"/>
  <ellipse cx="100" cy="82" rx="65" ry="45" fill="url(#hairGrad)"/>
  <path d="M 55 80 Q 60 100 65 130" stroke="url(#hairGrad)" stroke-width="18" fill="url(#hairGrad)" opacity="0.85"/>
  <path d="M 145 80 Q 140 100 135 130" stroke="url(#hairGrad)" stroke-width="18" fill="url(#hairGrad)" opacity="0.85"/>
  <path d="M 75 75 Q 85 68 95 72 Q 105 68 115 75" stroke="url(#hairGrad)" stroke-width="15" fill="url(#hairGrad)" opacity="0.9"/>
  <ellipse cx="100" cy="68" rx="50" ry="28" fill="url(#hairGrad)"/>`
        },
        {
            name: 'waves',
            hair: `
  <!-- Beach Waves: Relaxed texture -->
  <ellipse cx="100" cy="100" rx="90" ry="110" fill="url(#hairGrad)" opacity="0.85"/>
  <path d="M 40 80 Q 30 110 45 150" stroke="url(#hairGrad)" stroke-width="20" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 65 75 Q 55 110 70 165" stroke="url(#hairGrad)" stroke-width="22" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 100 72 Q 90 115 105 175" stroke="url(#hairGrad)" stroke-width="24" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 135 75 Q 145 110 130 165" stroke="url(#hairGrad)" stroke-width="22" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 160 80 Q 170 110 155 150" stroke="url(#hairGrad)" stroke-width="20" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 50 95 Q 55 105 50 115" stroke="#2c1f16" stroke-width="1.5" opacity="0.25" fill="none"/>
  <path d="M 150 95 Q 145 105 150 115" stroke="#2c1f16" stroke-width="1.5" opacity="0.25" fill="none"/>`
        },
        {
            name: 'straight',
            hair: `
  <!-- Sleek Straight -->
  <ellipse cx="100" cy="95" rx="85" ry="105" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 45 75 L 40 155" stroke="url(#hairGrad)" stroke-width="20" fill="url(#hairGrad)" opacity="0.9"/>
  <path d="M 70 70 L 68 170" stroke="url(#hairGrad)" stroke-width="22" fill="url(#hairGrad)" opacity="0.9"/>
  <path d="M 100 67 L 100 175" stroke="url(#hairGrad)" stroke-width="24" fill="url(#hairGrad)" opacity="0.9"/>
  <path d="M 130 70 L 132 170" stroke="url(#hairGrad)" stroke-width="22" fill="url(#hairGrad)" opacity="0.9"/>
  <path d="M 155 75 L 160 155" stroke="url(#hairGrad)" stroke-width="20" fill="url(#hairGrad)" opacity="0.9"/>
  <ellipse cx="100" cy="62" rx="65" ry="38" fill="url(#hairGrad)"/>`
        },
        {
            name: 'curls',
            hair: `
  <!-- Curls: Bouncy and voluminous -->
  <ellipse cx="100" cy="110" rx="95" ry="115" fill="url(#hairGrad)" opacity="0.85"/>
  <circle cx="55" cy="100" r="28" fill="url(#hairGrad)" opacity="0.9"/>
  <circle cx="145" cy="100" r="28" fill="url(#hairGrad)" opacity="0.9"/>
  <circle cx="40" cy="140" r="32" fill="url(#hairGrad)" opacity="0.9"/>
  <circle cx="160" cy="140" r="32" fill="url(#hairGrad)" opacity="0.9"/>
  <circle cx="75" cy="165" r="35" fill="url(#hairGrad)" opacity="0.9"/>
  <circle cx="125" cy="165" r="35" fill="url(#hairGrad)" opacity="0.9"/>
  <ellipse cx="100" cy="90" r="40" fill="url(#hairGrad)" opacity="0.92"/>
  <path d="M 70 95 Q 65 110 70 125" stroke="#2c1f16" stroke-width="2" opacity="0.3" fill="none"/>
  <path d="M 130 95 Q 135 110 130 125" stroke="#2c1f16" stroke-width="2" opacity="0.3" fill="none"/>`
        },
        {
            name: 'ponytail',
            hair: `
  <!-- Ponytail: Gathered hair -->
  <ellipse cx="100" cy="75" rx="72" ry="48" fill="url(#hairGrad)" opacity="0.9"/>
  <ellipse cx="100" cy="68" rx="65" ry="40" fill="url(#hairGrad)"/>
  <ellipse cx="100" cy="155" rx="28" ry="55" fill="url(#hairGrad)" opacity="0.95"/>
  <path d="M 80 95 Q 90 120 80 165" stroke="url(#hairGrad)" stroke-width="22" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 100 90 L 100 175" stroke="url(#hairGrad)" stroke-width="24" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 120 95 Q 110 120 120 165" stroke="url(#hairGrad)" stroke-width="22" fill="url(#hairGrad)" opacity="0.88"/>
  <ellipse cx="100" cy="100" rx="30" ry="8" fill="#1a1a1a" opacity="0.7"/>`
        },
        {
            name: 'braid',
            hair: `
  <!-- Braid: Woven pattern -->
  <ellipse cx="100" cy="75" rx="70" ry="47" fill="url(#hairGrad)" opacity="0.9"/>
  <ellipse cx="100" cy="68" rx="63" ry="39" fill="url(#hairGrad)"/>
  <ellipse cx="100" cy="115" rx="18" ry="15" fill="url(#hairGrad)" opacity="0.95"/>
  <ellipse cx="100" cy="135" rx="17" ry="14" fill="url(#hairGrad)" opacity="0.95"/>
  <ellipse cx="100" cy="155" rx="16" ry="13" fill="url(#hairGrad)" opacity="0.95"/>
  <ellipse cx="100" cy="173" rx="14" ry="11" fill="url(#hairGrad)" opacity="0.95"/>
  <path d="M 85 100 Q 95 115 90 140" stroke="url(#hairGrad)" stroke-width="8" fill="none" opacity="0.9"/>
  <path d="M 100 98 L 100 178" stroke="url(#hairGrad)" stroke-width="10" fill="none" opacity="0.9"/>
  <path d="M 115 100 Q 105 115 110 140" stroke="url(#hairGrad)" stroke-width="8" fill="none" opacity="0.9"/>
  <line x1="90" y1="108" x2="110" y2="118" stroke="#2c1f16" stroke-width="1.5" opacity="0.3"/>
  <line x1="110" y1="108" x2="90" y2="118" stroke="#2c1f16" stroke-width="1.5" opacity="0.3"/>
  <line x1="90" y1="128" x2="110" y2="138" stroke="#2c1f16" stroke-width="1.5" opacity="0.3"/>
  <line x1="110" y1="128" x2="90" y2="138" stroke="#2c1f16" stroke-width="1.5" opacity="0.3"/>`
        },
        {
            name: 'updo',
            hair: `
  <!-- Updo: Elegant swept up -->
  <ellipse cx="100" cy="72" rx="68" ry="45" fill="url(#hairGrad)" opacity="0.9"/>
  <path d="M 55 62 Q 45 50 65 42" stroke="url(#hairGrad)" stroke-width="15" fill="none" opacity="0.88"/>
  <path d="M 145 62 Q 155 50 135 42" stroke="url(#hairGrad)" stroke-width="15" fill="none" opacity="0.88"/>
  <ellipse cx="100" cy="40" rx="38" ry="28" fill="url(#hairGrad)" opacity="0.95"/>
  <ellipse cx="100" cy="37" rx="30" ry="21" fill="url(#hairGrad)"/>
  <path d="M 88 35 Q 100 28 112 35" stroke="#3d2b1f" stroke-width="2" opacity="0.4" fill="none"/>
  <path d="M 90 42 Q 100 36 110 42" stroke="#3d2b1f" stroke-width="2" opacity="0.4" fill="none"/>`
        },
        {
            name: 'shag',
            hair: `
  <!-- Shag: Choppy layers -->
  <ellipse cx="100" cy="95" rx="85" ry="105" fill="url(#hairGrad)" opacity="0.85"/>
  <path d="M 35 75 L 30 115" stroke="url(#hairGrad)" stroke-width="18" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 60 68 L 55 125" stroke="url(#hairGrad)" stroke-width="20" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 140 68 L 145 125" stroke="url(#hairGrad)" stroke-width="20" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 165 75 L 170 115" stroke="url(#hairGrad)" stroke-width="18" fill="url(#hairGrad)" opacity="0.88"/>
  <ellipse cx="100" cy="62" rx="62" ry="40" fill="url(#hairGrad)"/>
  <path d="M 60 75 L 62 98" stroke="#2c1f16" stroke-width="1" opacity="0.3"/>
  <path d="M 140 75 L 138 98" stroke="#2c1f16" stroke-width="1" opacity="0.3"/>`
        },
        {
            name: 'sidebangs',
            hair: `
  <!-- Side Bangs: Swept to one side -->
  <ellipse cx="100" cy="90" rx="88" ry="108" fill="url(#hairGrad)" opacity="0.86"/>
  <path d="M 40 80 L 35 145" stroke="url(#hairGrad)" stroke-width="19" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 155 80 L 160 120" stroke="url(#hairGrad)" stroke-width="14" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 75 70 Q 65 90 55 125" stroke="url(#hairGrad)" stroke-width="20" fill="url(#hairGrad)" opacity="0.9"/>
  <path d="M 90 67 Q 82 95 70 135" stroke="url(#hairGrad)" stroke-width="18" fill="url(#hairGrad)" opacity="0.9"/>
  <ellipse cx="65" cy="95" rx="25" ry="42" fill="url(#hairGrad)" opacity="0.9"/>
  <ellipse cx="100" cy="62" rx="60" ry="38" fill="url(#hairGrad)"/>`
        },
        {
            name: 'wavybob',
            hair: `
  <!-- Wavy Bob: Chin length with waves -->
  <ellipse cx="100" cy="98" rx="82" ry="92" fill="url(#hairGrad)" opacity="0.86"/>
  <path d="M 42 78 Q 38 105 47 142" stroke="url(#hairGrad)" stroke-width="22" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 68 73 Q 62 105 72 155" stroke="url(#hairGrad)" stroke-width="24" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 100 70 Q 93 110 102 160" stroke="url(#hairGrad)" stroke-width="26" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 132 73 Q 138 105 128 155" stroke="url(#hairGrad)" stroke-width="24" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 158 78 Q 162 105 153 142" stroke="url(#hairGrad)" stroke-width="22" fill="url(#hairGrad)" opacity="0.88"/>
  <ellipse cx="100" cy="65" rx="58" ry="36" fill="url(#hairGrad)"/>
  <path d="M 52 98 Q 57 108 52 118" stroke="#2c1f16" stroke-width="1.5" opacity="0.25" fill="none"/>
  <path d="M 148 98 Q 143 108 148 118" stroke="#2c1f16" stroke-width="1.5" opacity="0.25" fill="none"/>`
        },
        {
            name: 'shorthair',
            hair: `
  <!-- Short Hair: Above shoulders -->
  <ellipse cx="100" cy="78" rx="78" ry="52" fill="url(#hairGrad)" opacity="0.9"/>
  <ellipse cx="100" cy="75" rx="72" ry="46" fill="url(#hairGrad)"/>
  <path d="M 48 70 Q 45 90 52 115" stroke="url(#hairGrad)" stroke-width="16" fill="url(#hairGrad)" opacity="0.88"/>
  <path d="M 152 70 Q 155 90 148 115" stroke="url(#hairGrad)" stroke-width="16" fill="url(#hairGrad)" opacity="0.88"/>
  <ellipse cx="100" cy="62" rx="55" ry="33" fill="url(#hairGrad)"/>
  <ellipse cx="100" cy="75" rx="58" ry="35" fill="url(#hairGrad)" opacity="0.92"/>`
        },
        {
            name: 'halfuphalfdown',
            hair: `
  <!-- Half Up Half Down: Pinned top, loose bottom -->
  <ellipse cx="100" cy="110" rx="90" ry="115" fill="url(#hairGrad)" opacity="0.84"/>
  <path d="M 40 80 Q 35 115 55 160" stroke="url(#hairGrad)" stroke-width="20" fill="url(#hairGrad)" opacity="0.87"/>
  <path d="M 70 75 Q 65 115 80 170" stroke="url(#hairGrad)" stroke-width="22" fill="url(#hairGrad)" opacity="0.87"/>
  <path d="M 130 75 Q 135 115 120 170" stroke="url(#hairGrad)" stroke-width="22" fill="url(#hairGrad)" opacity="0.87"/>
  <path d="M 160 80 Q 165 115 145 160" stroke="url(#hairGrad)" stroke-width="20" fill="url(#hairGrad)" opacity="0.87"/>
  <ellipse cx="100" cy="55" rx="52" ry="30" fill="url(#hairGrad)" opacity="0.95"/>
  <circle cx="100" cy="62" r="6" fill="#1a1a1a" opacity="0.6"/>`
        },
        {
            name: 'voluminous',
            hair: `
  <!-- Voluminous: Big and bouncy -->
  <ellipse cx="100" cy="115" rx="98" ry="120" fill="url(#hairGrad)" opacity="0.82"/>
  <ellipse cx="30" cy="120" rx="38" ry="70" fill="url(#hairGrad)" opacity="0.88"/>
  <ellipse cx="170" cy="120" rx="38" ry="70" fill="url(#hairGrad)" opacity="0.88"/>
  <ellipse cx="100" cy="50" rx="82" ry="52" fill="url(#hairGrad)" opacity="0.92"/>
  <ellipse cx="100" cy="45" rx="72" ry="44" fill="url(#hairGrad)"/>
  <ellipse cx="65" cy="155" rx="45" ry="58" fill="url(#hairGrad)" opacity="0.88"/>
  <ellipse cx="135" cy="155" rx="45" ry="58" fill="url(#hairGrad)" opacity="0.88"/>
  <ellipse cx="100" cy="40" rx="60" ry="35" fill="url(#hairGrad)" opacity="0.95"/>`
        }
    ],
    unisex: [
        {
            name: 'crop',
            hair: `
  <!-- Textured Crop -->
  <ellipse cx="100" cy="88" rx="70" ry="50" fill="url(#hairGrad)" opacity="0.88"/>
  <ellipse cx="100" cy="84" rx="63" ry="42" fill="url(#hairGrad)"/>
  <path d="M 55 85 L 52 115" stroke="url(#hairGrad)" stroke-width="16" fill="url(#hairGrad)" opacity="0.85"/>
  <path d="M 145 85 L 148 115" stroke="url(#hairGrad)" stroke-width="16" fill="url(#hairGrad)" opacity="0.85"/>
  <path d="M 70 78 Q 82 70 95 75 Q 108 70 120 78" stroke="url(#hairGrad)" stroke-width="18" fill="url(#hairGrad)" opacity="0.9"/>
  <ellipse cx="100" cy="68" rx="48" ry="30" fill="url(#hairGrad)"/>
  <path d="M 75 82 L 78 95" stroke="#2c1f16" stroke-width="1" opacity="0.3"/>
  <path d="M 100 76 L 100 90" stroke="#2c1f16" stroke-width="1" opacity="0.3"/>
  <path d="M 125 82 L 122 95" stroke="#2c1f16" stroke-width="1" opacity="0.3"/>`
        },
        {
            name: 'buzz',
            hair: `
  <!-- Buzz Cut: Ultra short -->
  <ellipse cx="100" cy="98" rx="52" ry="40" fill="url(#hairGrad)" opacity="0.95"/>
  <ellipse cx="100" cy="94" rx="48" ry="35" fill="url(#hairGrad)"/>
  <circle cx="68" cy="102" r="3" fill="#2c1f16" opacity="0.3"/>
  <circle cx="85" cy="97" r="3" fill="#2c1f16" opacity="0.3"/>
  <circle cx="100" cy="94" r="3" fill="#2c1f16" opacity="0.3"/>
  <circle cx="115" cy="97" r="3" fill="#2c1f16" opacity="0.3"/>
  <circle cx="132" cy="102" r="3" fill="#2c1f16" opacity="0.3"/>`
        }
    ]
};

function generateSVG(hairContent) {
    const base = createBaseSVG();
    return `${base}${hairContent}
</svg>`;
}

function createHairstyleFiles() {
    console.log('🎨 Generating professional hairstyle SVGs...\n');

    let created = 0;
    let errors = 0;

    // Process each category
    ['male', 'female', 'unisex'].forEach(category => {
        const styles = hairstyles[category];
        const dirPath = path.join(__dirname, 'assets', 'hair', category);

        // Ensure directory exists
        if (!fs.existsSync(dirPath)) {
            fs.mkdirSync(dirPath, { recursive: true });
        }

        styles.forEach(style => {
            try {
                const svg = generateSVG(style.hair);
                const filePath = path.join(dirPath, `${style.name}.svg`);
                fs.writeFileSync(filePath, svg, 'utf8');
                console.log(`✅ Created ${category}/${style.name}.svg`);
                created++;
            } catch (error) {
                console.error(`❌ Error creating ${style.name}.svg:`, error.message);
                errors++;
            }
        });
    });

    console.log('\n' + '='.repeat(60));
    console.log(`✨ Generated ${created} hairstyle SVGs`);
    if (errors > 0) {
        console.log(`⚠️  ${errors} errors occurred`);
    }
    console.log('='.repeat(60));

    console.log('\n🎉 All professional hairstyle illustrations created!');
    console.log('\nNext steps:');
    console.log('1. Test: npm run dev:frontend');
    console.log('2. Navigate to style selection page');
    console.log('3. View your new professional hairstyle icons!');
}

// Run the generator
createHairstyleFiles();
