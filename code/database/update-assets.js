require('dotenv').config();
const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'local.db');
const db = new Database(dbPath);

// Update asset paths to use .svg instead of .png
const updates = [
    { id: 'M01', path: '/assets/hair/male/fade.svg' },
    { id: 'M02', path: '/assets/hair/male/undercut.svg' },
    { id: 'M03', path: '/assets/hair/male/pompadour.svg' },
    { id: 'M04', path: '/assets/hair/male/crew.svg' },
    { id: 'M05', path: '/assets/hair/male/quiff.svg' },
    { id: 'F01', path: '/assets/hair/female/layers.svg' },
    { id: 'F02', path: '/assets/hair/female/bob.svg' },
    { id: 'F03', path: '/assets/hair/female/pixie.svg' },
    { id: 'F04', path: '/assets/hair/female/waves.svg' },
    { id: 'F05', path: '/assets/hair/female/straight.svg' },
    { id: 'U01', path: '/assets/hair/unisex/crop.svg' },
    { id: 'U02', path: '/assets/hair/unisex/buzz.svg' },
];

const stmt = db.prepare('UPDATE hairstyles SET assetPath = ? WHERE styleId = ?');

for (const update of updates) {
    stmt.run(update.path, update.id);
    console.log(`✅ Updated ${update.id} -> ${update.path}`);
}

console.log('\n✨ All asset paths updated!');
db.close();
