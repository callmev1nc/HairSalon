const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'local.db');
const db = new Database(dbPath);

console.log('🔄 Migrating existing customers with gender="other"...');

try {
    // Check if any customers have gender='other'
    const checkStmt = db.prepare('SELECT COUNT(*) as count FROM customers WHERE gender = ?');
    const result = checkStmt.get('other');

    if (result.count > 0) {
        console.log(`Found ${result.count} customers with gender='other'`);

        // Update all 'other' gender customers to 'female'
        const updateStmt = db.prepare('UPDATE customers SET gender = ? WHERE gender = ?');
        const updateResult = updateStmt.run('female', 'other');

        console.log(`✅ Updated ${updateResult.changes} customers from 'other' to 'female'`);
    } else {
        console.log('✅ No customers with gender="other" found - no migration needed');
    }

    // Verify the migration
    const verifyStmt = db.prepare('SELECT COUNT(*) as count FROM customers WHERE gender = ?');
    const verifyResult = verifyStmt.get('other');

    if (verifyResult.count === 0) {
        console.log('✅ Migration successful - no "other" genders remain');
    } else {
        console.log(`⚠️  Warning: ${verifyResult.count} customers still have gender="other"`);
    }

} catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
} finally {
    db.close();
}
