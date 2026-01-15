const { initDatabase, hairstyleOps } = require('./backend/services/database');

// Initialize database
initDatabase();

// New male hairstyles (M16-M40)
const newMaleHairstyles = [
    { styleId: 'M16', name: 'Textured Fringe', genderType: 'male', compatibleFaceShapes: ['oval', 'square'], assetPath: 'assets/hair/male/texturedfringe.svg', description: 'Choppy fringe with textured sides' },
    { styleId: 'M17', name: 'Crew Cut Fade', genderType: 'male', compatibleFaceShapes: ['oval', 'round'], assetPath: 'assets/hair/male/crewcutfade.svg', description: 'Classic crew with faded sides' },
    { styleId: 'M18', name: 'Side Swept', genderType: 'male', compatibleFaceShapes: ['oval', 'heart'], assetPath: 'assets/hair/male/sideswept.svg', description: 'Hair swept to one side' },
    { styleId: 'M19', name: 'Spiky', genderType: 'male', compatibleFaceShapes: ['oval', 'square'], assetPath: 'assets/hair/male/spiky.svg', description: 'Short spiked style' },
    { styleId: 'M20', name: 'Caesar Cut', genderType: 'male', compatibleFaceShapes: ['oval', 'round'], assetPath: 'assets/hair/male/caesarcut.svg', description: 'Short with horizontal fringe' },
    { styleId: 'M21', name: 'Brush Up', genderType: 'male', compatibleFaceShapes: ['oval', 'square'], assetPath: 'assets/hair/male/brushup.svg', description: 'Brushed up front' },
    { styleId: 'M22', name: 'Angular Fringe', genderType: 'male', compatibleFaceShapes: ['oval', 'diamond'], assetPath: 'assets/hair/male/angularfringe.svg', description: 'Diagonal fringe style' },
    { styleId: 'M23', name: 'Disconnected Undercut', genderType: 'male', compatibleFaceShapes: ['oval', 'square'], assetPath: 'assets/hair/male/disconnectedundercut.svg', description: 'Extreme contrast cut' },
    { styleId: 'M24', name: 'Modern Quiff', genderType: 'male', compatibleFaceShapes: ['oval', 'round'], assetPath: 'assets/hair/male/modernquiff.svg', description: 'Contemporary quiff' },
    { styleId: 'M25', name: 'Faux Hawk Fade', genderType: 'male', compatibleFaceShapes: ['oval', 'square'], assetPath: 'assets/hair/male/fauxhawkfade.svg', description: 'Faux hawk with fade' },
    { styleId: 'M26', name: 'Hard Part', genderType: 'male', compatibleFaceShapes: ['oval', 'square'], assetPath: 'assets/hair/male/hardpart.svg', description: 'Defined side part' },
    { styleId: 'M27', name: 'Slicked Back Undercut', genderType: 'male', compatibleFaceShapes: ['oval', 'square'], assetPath: 'assets/hair/male/slickedbackundercut.svg', description: 'Undercut with slicked top' },
    { styleId: 'M28', name: 'Textured Crop', genderType: 'male', compatibleFaceShapes: ['oval', 'round'], assetPath: 'assets/hair/male/texturedcrop.svg', description: 'Choppy textured cut' },
    { styleId: 'M29', name: 'Bowl Cut Modern', genderType: 'male', compatibleFaceShapes: ['oval', 'round'], assetPath: 'assets/hair/male/bowlcutmodern.svg', description: 'Modern bowl cut' },
    { styleId: 'M30', name: 'Curly Fade', genderType: 'male', compatibleFaceShapes: ['oval', 'round', 'square'], assetPath: 'assets/hair/male/curlyfade.svg', description: 'Fade for curly hair' },
    { styleId: 'M31', name: 'Bro Flow', genderType: 'male', compatibleFaceShapes: ['oval', 'diamond'], assetPath: 'assets/hair/male/broflow.svg', description: 'Longer flowing style' },
    { styleId: 'M32', name: 'Surfer Hair', genderType: 'male', compatibleFaceShapes: ['oval', 'diamond'], assetPath: 'assets/hair/male/surferhair.svg', description: 'Beachy tousled look' },
    { styleId: 'M33', name: 'Two Block Cut', genderType: 'male', compatibleFaceShapes: ['oval', 'heart'], assetPath: 'assets/hair/male/twoblockcut.svg', description: 'Korean style two-block' },
    { styleId: 'M34', name: 'Ex Fringe', genderType: 'male', compatibleFaceShapes: ['oval', 'diamond'], assetPath: 'assets/hair/male/exfringe.svg', description: 'Extended fringe' },
    { styleId: 'M35', name: 'Wolf Cut', genderType: 'male', compatibleFaceShapes: ['oval', 'diamond'], assetPath: 'assets/hair/male/wolfcut.svg', description: 'Textured layered cut' },
    { styleId: 'M36', name: 'Mullet', genderType: 'male', compatibleFaceShapes: ['oval', 'square'], assetPath: 'assets/hair/male/mullet.svg', description: 'Business in front, party in back' },
    { styleId: 'M37', name: 'Dreadlocks', genderType: 'male', compatibleFaceShapes: ['oval', 'round', 'square'], assetPath: 'assets/hair/male/dreadlocks.svg', description: 'Locs style' },
    { styleId: 'M38', name: 'Afro', genderType: 'male', compatibleFaceShapes: ['round', 'oval'], assetPath: 'assets/hair/male/afro.svg', description: 'Natural rounded style' },
    { styleId: 'M39', name: 'Line Up', genderType: 'male', compatibleFaceShapes: ['oval', 'square'], assetPath: 'assets/hair/male/lineup.svg', description: 'Clean lined edges' },
    { styleId: 'M40', name: 'Shaggy', genderType: 'male', compatibleFaceShapes: ['oval', 'diamond'], assetPath: 'assets/hair/male/shaggy.svg', description: 'Messy layered look' }
];

// New female hairstyles (F12-F40)
const newFemaleHairstyles = [
    { styleId: 'F12', name: 'Lob', genderType: 'female', compatibleFaceShapes: ['oval', 'heart'], assetPath: 'assets/hair/female/lob.svg', description: 'Long bob cut' },
    { styleId: 'F13', name: 'Blunt Bob', genderType: 'female', compatibleFaceShapes: ['oval', 'square'], assetPath: 'assets/hair/female/bluntbob.svg', description: 'Sharp cut bob' },
    { styleId: 'F14', name: 'A-Line Bob', genderType: 'female', compatibleFaceShapes: ['oval', 'heart', 'square'], assetPath: 'assets/hair/female/alinebob.svg', description: 'Angled bob' },
    { styleId: 'F15', name: 'Asymmetrical Bob', genderType: 'female', compatibleFaceShapes: ['oval', 'heart'], assetPath: 'assets/hair/female/asymmetricalbob.svg', description: 'Uneven bob lengths' },
    { styleId: 'F16', name: 'Textured Bob', genderType: 'female', compatibleFaceShapes: ['oval', 'round'], assetPath: 'assets/hair/female/texturedbob.svg', description: 'Choppy bob' },
    { styleId: 'F17', name: 'French Bob', genderType: 'female', compatibleFaceShapes: ['oval', 'heart'], assetPath: 'assets/hair/female/frenchbob.svg', description: 'Chic short bob' },
    { styleId: 'F18', name: 'Pixie Bob', genderType: 'female', compatibleFaceShapes: ['oval', 'heart'], assetPath: 'assets/hair/female/pixiebob.svg', description: 'Pixie-bob hybrid' },
    { styleId: 'F19', name: 'Long Pixie', genderType: 'female', compatibleFaceShapes: ['oval', 'heart', 'diamond'], assetPath: 'assets/hair/female/longpixie.svg', description: 'Extended pixie' },
    { styleId: 'F20', name: 'Side Part Pixie', genderType: 'female', compatibleFaceShapes: ['oval', 'heart'], assetPath: 'assets/hair/female/sidepartpixie.svg', description: 'Pixie with side part' },
    { styleId: 'F21', name: 'Layered Cut', genderType: 'female', compatibleFaceShapes: ['oval', 'round', 'square'], assetPath: 'assets/hair/female/layeredcut.svg', description: 'Face-framing layers' },
    { styleId: 'F22', name: 'Long Layers', genderType: 'female', compatibleFaceShapes: ['oval', 'round', 'heart'], assetPath: 'assets/hair/female/longlayers.svg', description: 'Cascade layers' },
    { styleId: 'F23', name: 'Feathered', genderType: 'female', compatibleFaceShapes: ['oval', 'heart'], assetPath: 'assets/hair/female/feathered.svg', description: 'Feathered layers' },
    { styleId: 'F24', name: 'Blunt Cut', genderType: 'female', compatibleFaceShapes: ['oval', 'square'], assetPath: 'assets/hair/female/bluntcut.svg', description: 'One-length blunt' },
    { styleId: 'F25', name: 'V-Cut', genderType: 'female', compatibleFaceShapes: ['oval', 'heart'], assetPath: 'assets/hair/female/vcut.svg', description: 'V-shaped back' },
    { styleId: 'F26', name: 'U-Cut', genderType: 'female', compatibleFaceShapes: ['oval', 'heart', 'round'], assetPath: 'assets/hair/female/ucut.svg', description: 'U-shaped back' },
    { styleId: 'F27', name: 'Wispy Bangs', genderType: 'female', compatibleFaceShapes: ['oval', 'heart', 'diamond'], assetPath: 'assets/hair/female/wispybangs.svg', description: 'Thin bangs style' },
    { styleId: 'F28', name: 'Curtain Bangs', genderType: 'female', compatibleFaceShapes: ['oval', 'heart', 'diamond'], assetPath: 'assets/hair/female/curtainbangs.svg', description: 'Center-parted bangs' },
    { styleId: 'F29', name: 'Baby Bangs', genderType: 'female', compatibleFaceShapes: ['oval', 'heart', 'diamond'], assetPath: 'assets/hair/female/babybangs.svg', description: 'Very short bangs' },
    { styleId: 'F30', name: 'Bangs with Waves', genderType: 'female', compatibleFaceShapes: ['oval', 'heart', 'round'], assetPath: 'assets/hair/female/bangswithwaves.svg', description: 'Wavy hair with bangs' },
    { styleId: 'F31', name: 'High Ponytail', genderType: 'female', compatibleFaceShapes: ['oval', 'heart', 'diamond'], assetPath: 'assets/hair/female/highponytail.svg', description: 'Elevated pony' },
    { styleId: 'F32', name: 'Messy Bun', genderType: 'female', compatibleFaceShapes: ['oval', 'heart', 'round'], assetPath: 'assets/hair/female/messybun.svg', description: 'Casual bun' },
    { styleId: 'F33', name: 'Top Knot', genderType: 'female', compatibleFaceShapes: ['oval', 'heart', 'diamond'], assetPath: 'assets/hair/female/topknot.svg', description: 'High bun' },
    { styleId: 'F34', name: 'Space Buns', genderType: 'female', compatibleFaceShapes: ['oval', 'heart', 'round'], assetPath: 'assets/hair/female/spacebuns.svg', description: 'Double buns' },
    { styleId: 'F35', name: 'Braided Crown', genderType: 'female', compatibleFaceShapes: ['oval', 'heart'], assetPath: 'assets/hair/female/braidedcrown.svg', description: 'Crown braid' },
    { styleId: 'F36', name: 'French Braid', genderType: 'female', compatibleFaceShapes: ['oval', 'heart', 'round'], assetPath: 'assets/hair/female/frenchbraid.svg', description: 'Classic french braid' },
    { styleId: 'F37', name: 'Dutch Braid', genderType: 'female', compatibleFaceShapes: ['oval', 'heart', 'round'], assetPath: 'assets/hair/female/dutchbraid.svg', description: 'Reverse french braid' },
    { styleId: 'F38', name: 'Fishtail Braid', genderType: 'female', compatibleFaceShapes: ['oval', 'heart'], assetPath: 'assets/hair/female/fishtailbraid.svg', description: 'Intricate braid' },
    { styleId: 'F39', name: 'Side Braid', genderType: 'female', compatibleFaceShapes: ['oval', 'heart', 'round'], assetPath: 'assets/hair/female/sidebraid.svg', description: 'Side-swept braid' },
    { styleId: 'F40', name: 'Waterfall Braid', genderType: 'female', compatibleFaceShapes: ['oval', 'heart'], assetPath: 'assets/hair/female/waterfallbraid.svg', description: 'Cascading braid' }
];

// Add all new hairstyles to database
console.log('📝 Adding new male hairstyles to database...');
newMaleHairstyles.forEach(hairstyle => {
    try {
        hairstyleOps.create(hairstyle);
        console.log(`✅ Added: ${hairstyle.styleId} - ${hairstyle.name}`);
    } catch (error) {
        console.log(`⚠️  Skipped ${hairstyle.styleId} (may already exist)`);
    }
});

console.log('\n📝 Adding new female hairstyles to database...');
newFemaleHairstyles.forEach(hairstyle => {
    try {
        hairstyleOps.create(hairstyle);
        console.log(`✅ Added: ${hairstyle.styleId} - ${hairstyle.name}`);
    } catch (error) {
        console.log(`⚠️  Skipped ${hairstyle.styleId} (may already exist)`);
    }
});

console.log('\n🎉 All new hairstyles added to database!');
console.log(`📊 Total male hairstyles: 40`);
console.log(`📊 Total female hairstyles: 40`);
console.log(`📊 Total hairstyles: 80`);
