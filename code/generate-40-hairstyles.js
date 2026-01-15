const fs = require('fs');
const path = require('path');

// Additional Male Hairstyles (23 more to reach 40 total)
const maleHairstyles = [
    // Already have: M01-M15 (fade, undercut, pompadour, crew, textured quiff, buzz, side part, fauxhawk, ivy league, slick back, high and tight, french crop, taper, comb over, mohawk)
    { id: 'M16', name: 'Textured Fringe', description: 'Choppy fringe with textured sides' },
    { id: 'M17', name: 'Crew Cut Fade', description: 'Classic crew with faded sides' },
    { id: 'M18', name: 'Side Swept', description: 'Hair swept to one side' },
    { id: 'M19', name: 'Spiky', description: 'Short spiked style' },
    { id: 'M20', name: 'Caesar Cut', description: 'Short with horizontal fringe' },
    { id: 'M21', name: 'Brush Up', description: 'Brushed up front' },
    { id: 'M22', name: 'Angular Fringe', description: 'Diagonal fringe style' },
    { id: 'M23', name: 'Disconnected Undercut', description: 'Extreme contrast cut' },
    { id: 'M24', name: 'Modern Quiff', description: 'Contemporary quiff' },
    { id: 'M25', name: 'Faux Hawk Fade', description: 'Faux hawk with fade' },
    { id: 'M26', name: 'Hard Part', description: 'Defined side part' },
    { id: 'M27', name: 'Slicked Back Undercut', description: 'Undercut with slicked top' },
    { id: 'M28', name: 'Textured Crop', description: 'Choppy textured cut' },
    { id: 'M29', name: 'Bowl Cut Modern', description: 'Modern bowl cut' },
    { id: 'M30', name: 'Curly Fade', description: 'Fade for curly hair' },
    { id: 'M31', name: 'Bro Flow', description: 'Longer flowing style' },
    { id: 'M32', name: 'Surfer Hair', description: 'Beachy tousled look' },
    { id: 'M33', name: 'Two Block Cut', description: 'Korean style two-block' },
    { id: 'M34', name: 'Ex Fringe', description: 'Extended fringe' },
    { id: 'M35', name: 'Wolf Cut', description: 'Textured layered cut' },
    { id: 'M36', name: 'Mullet', description: 'Business in front, party in back' },
    { id: 'M37', name: 'Dreadlocks', description: 'Locs style' },
    { id: 'M38', name: 'Afro', description: 'Natural rounded style' },
    { id: 'M39', name: 'Line Up', description: 'Clean lined edges' },
    { id: 'M40', name: 'Shaggy', description: 'Messy layered look' }
];

// Additional Female Hairstyles (29 more to reach 40 total)
const femaleHairstyles = [
    // Already have: F01-F11 (long layers, bob, pixie, beach waves, sleek straight, curls, ponytail, braid, updo, shag, side bangs, wavy bob, half up half down, short hair, voluminous)
    { id: 'F12', name: 'Lob', description: 'Long bob cut' },
    { id: 'F13', name: 'Blunt Bob', description: 'Sharp cut bob' },
    { id: 'F14', name: 'A-Line Bob', description: 'Angled bob' },
    { id: 'F15', name: 'Asymmetrical Bob', description: 'Uneven bob lengths' },
    { id: 'F16', name: 'Textured Bob', description: 'Choppy bob' },
    { id: 'F17', name: 'French Bob', description: 'Chic short bob' },
    { id: 'F18', name: 'Pixie Bob', description: 'Pixie-bob hybrid' },
    { id: 'F19', name: 'Long Pixie', description: 'Extended pixie' },
    { id: 'F20', name: 'Side Part Pixie', description: 'Pixie with side part' },
    { id: 'F21', name: 'Layered Cut', description: 'Face-framing layers' },
    { id: 'F22', name: 'Long Layers', description: 'Cascade layers' },
    { id: 'F23', name: 'Feathered', description: 'Feathered layers' },
    { id: 'F24', name: 'Blunt Cut', description: 'One-length blunt' },
    { id: 'F25', name: 'V-Cut', description: 'V-shaped back' },
    { id: 'F26', name: 'U-Cut', description: 'U-shaped back' },
    { id: 'F27', name: 'Wispy Bangs', description: 'Thin bangs style' },
    { id: 'F28', name: 'Curtain Bangs', description: 'Center-parted bangs' },
    { id: 'F29', name: 'Baby Bangs', description: 'Very short bangs' },
    { id: 'F30', name: 'Bangs with Waves', description: 'Wavy hair with bangs' },
    { id: 'F31', name: 'High Ponytail', description: 'Elevated pony' },
    { id: 'F32', name: 'Messy Bun', description: 'Casual bun' },
    { id: 'F33', name: 'Top Knot', description: 'High bun' },
    { id: 'F34', name: 'Space Buns', description: 'Double buns' },
    { id: 'F35', name: 'Braided Crown', description: 'Crown braid' },
    { id: 'F36', name: 'French Braid', description: 'Classic french braid' },
    { id: 'F37', name: 'Dutch Braid', description: 'Reverse french braid' },
    { id: 'F38', name: 'Fishtail Braid', description: 'Intricate braid' },
    { id: 'F39', name: 'Side Braid', description: 'Side-swept braid' },
    { id: 'F40', name: 'Waterfall Braid', description: 'Cascading braid' }
];

function generateMaleSVG(hairstyle) {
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

  <!-- ${hairstyle.name} -->
  <ellipse cx="100" cy="75" rx="52" ry="38" fill="url(#hairGrad)" opacity="0.85"/>
  <path d="M 55 72 Q 65 58 80 65 Q 90 55 100 62 Q 110 55 120 65 Q 135 58 145 72" fill="url(#hairGrad)" opacity="0.95"/>
  <ellipse cx="60" cy="110" rx="14" ry="28" fill="url(#hairGrad)" opacity="0.35"/>
  <ellipse cx="140" cy="110" rx="14" ry="28" fill="url(#hairGrad)" opacity="0.35"/>
</svg>`;
}

function generateFemaleSVG(hairstyle) {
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
  <ellipse cx="100" cy="130" rx="40" ry="48" fill="url(#skinGrad)"/>
  <rect x="90" y="165" width="20" height="28" fill="url(#skinGrad)"/>

  <!-- ${hairstyle.name} -->
  <ellipse cx="100" cy="70" rx="58" ry="45" fill="url(#hairGrad)" opacity="0.9"/>
  <path d="M 48 68 Q 60 50 75 58 Q 88 48 100 55 Q 112 48 125 58 Q 140 50 152 68" fill="url(#hairGrad)" opacity="0.95"/>
  <ellipse cx="55" cy="115" rx="16" ry="35" fill="url(#hairGrad)" opacity="0.5"/>
  <ellipse cx="145" cy="115" rx="16" ry="35" fill="url(#hairGrad)" opacity="0.5"/>
  <path d="M 55 100 Q 45 130 50 160" stroke="url(#hairGrad)" stroke-width="8" fill="none" opacity="0.4" stroke-linecap="round"/>
  <path d="M 145 100 Q 155 130 150 160" stroke="url(#hairGrad)" stroke-width="8" fill="none" opacity="0.4" stroke-linecap="round"/>
</svg>`;
}

// Create directories
const maleDir = path.join(__dirname, 'assets/hair/male');
const femaleDir = path.join(__dirname, 'assets/hair/female');

if (!fs.existsSync(maleDir)) fs.mkdirSync(maleDir, { recursive: true });
if (!fs.existsSync(femaleDir)) fs.mkdirSync(femaleDir, { recursive: true });

// Generate male hairstyles
maleHairstyles.forEach(style => {
    const filename = style.name.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '') + '.svg';
    const filepath = path.join(maleDir, filename);
    const svg = generateMaleSVG(style);
    fs.writeFileSync(filepath, svg);
    console.log(`✅ Created: ${filename} - ${style.name}`);
});

// Generate female hairstyles
femaleHairstyles.forEach(style => {
    const filename = style.name.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '') + '.svg';
    const filepath = path.join(femaleDir, filename);
    const svg = generateFemaleSVG(style);
    fs.writeFileSync(filepath, svg);
    console.log(`✅ Created: ${filename} - ${style.name}`);
});

console.log('\n🎉 Generated 52 new hairstyle SVG files!');
console.log(`📁 Male: ${maleHairstyles.length} files`);
console.log(`📁 Female: ${femaleHairstyles.length} files`);
