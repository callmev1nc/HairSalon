const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Ensure database directory exists
const dbDir = path.join(__dirname, '../../database');
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'local.db');
let db = null;

function getDb() {
    if (!db) {
        db = new Database(dbPath);
        db.pragma('journal_mode = WAL');
    }
    return db;
}

function initDatabase() {
    const db = getDb();

    // Create tables
    db.exec(`
    -- Customer Table
    CREATE TABLE IF NOT EXISTS customers (
      customerId TEXT PRIMARY KEY,
      faceId TEXT,
      gender TEXT CHECK(gender IN ('male', 'female')),
      favoriteStyles TEXT DEFAULT '[]',
      blockedStyles TEXT DEFAULT '[]',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      synced INTEGER DEFAULT 0
    );

    -- Hairstyle Table
    CREATE TABLE IF NOT EXISTS hairstyles (
      styleId TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      genderType TEXT CHECK(genderType IN ('male', 'female', 'unisex')),
      compatibleFaceShapes TEXT DEFAULT '[]',
      assetPath TEXT NOT NULL,
      description TEXT,
      previewImagePath TEXT,
      previewGeneratedAt DATETIME,
      previewGenerationStatus TEXT DEFAULT 'pending',
      synced INTEGER DEFAULT 0
    );

    -- Rating Table
    CREATE TABLE IF NOT EXISTS ratings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customerId TEXT REFERENCES customers(customerId),
      styleId TEXT REFERENCES hairstyles(styleId),
      stars INTEGER CHECK(stars BETWEEN 1 AND 5),
      date DATE DEFAULT CURRENT_DATE,
      notes TEXT,
      synced INTEGER DEFAULT 0
    );

    -- Visit History Table
    CREATE TABLE IF NOT EXISTS visits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customerId TEXT REFERENCES customers(customerId),
      styleId TEXT REFERENCES hairstyles(styleId),
      hairColor TEXT,
      generatedImagePath TEXT,
      visitDate DATETIME DEFAULT CURRENT_TIMESTAMP,
      confirmed INTEGER DEFAULT 0,
      synced INTEGER DEFAULT 0
    );
  `);

    // Add new columns to existing hairstyles table (for databases created before this update)
    try {
      db.exec(`ALTER TABLE hairstyles ADD COLUMN previewImagePath TEXT`);
    } catch (e) {
      // Column already exists, ignore error
    }
    try {
      db.exec(`ALTER TABLE hairstyles ADD COLUMN previewGeneratedAt DATETIME`);
    } catch (e) {
      // Column already exists, ignore error
    }
    try {
      db.exec(`ALTER TABLE hairstyles ADD COLUMN previewGenerationStatus TEXT DEFAULT 'pending'`);
    } catch (e) {
      // Column already exists, ignore error
    }

    console.log('📦 Database tables created');
    return db;
}

// CRUD Operations for Customers
const customerOps = {
    getAll: () => {
        return getDb().prepare('SELECT * FROM customers ORDER BY createdAt DESC').all();
    },

    getById: (customerId) => {
        return getDb().prepare('SELECT * FROM customers WHERE customerId = ?').get(customerId);
    },

    create: (customer) => {
        const stmt = getDb().prepare(`
      INSERT INTO customers (customerId, faceId, gender, favoriteStyles, blockedStyles)
      VALUES (?, ?, ?, ?, ?)
    `);
        return stmt.run(
            customer.customerId,
            customer.faceId || null,
            customer.gender,
            JSON.stringify(customer.favoriteStyles || []),
            JSON.stringify(customer.blockedStyles || [])
        );
    },

    update: (customerId, updates) => {
        const fields = [];
        const values = [];

        if (updates.gender) { fields.push('gender = ?'); values.push(updates.gender); }
        if (updates.favoriteStyles) { fields.push('favoriteStyles = ?'); values.push(JSON.stringify(updates.favoriteStyles)); }
        if (updates.blockedStyles) { fields.push('blockedStyles = ?'); values.push(JSON.stringify(updates.blockedStyles)); }

        fields.push('updatedAt = CURRENT_TIMESTAMP', 'synced = 0');
        values.push(customerId);

        const stmt = getDb().prepare(`UPDATE customers SET ${fields.join(', ')} WHERE customerId = ?`);
        return stmt.run(...values);
    },

    delete: (customerId) => {
        return getDb().prepare('DELETE FROM customers WHERE customerId = ?').run(customerId);
    }
};

// CRUD Operations for Hairstyles
const hairstyleOps = {
    getAll: () => {
        return getDb().prepare('SELECT * FROM hairstyles').all();
    },

    getByGender: (gender) => {
        return getDb().prepare(
            'SELECT * FROM hairstyles WHERE genderType = ? OR genderType = ?'
        ).all(gender, 'unisex');
    },

    getById: (styleId) => {
        return getDb().prepare('SELECT * FROM hairstyles WHERE styleId = ?').get(styleId);
    },

    create: (hairstyle) => {
        const stmt = getDb().prepare(`
      INSERT OR REPLACE INTO hairstyles (styleId, name, genderType, compatibleFaceShapes, assetPath, description)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
        return stmt.run(
            hairstyle.styleId,
            hairstyle.name,
            hairstyle.genderType,
            JSON.stringify(hairstyle.compatibleFaceShapes || []),
            hairstyle.assetPath,
            hairstyle.description || ''
        );
    },

    // Preview image operations
    updatePreviewImagePath: (styleId, imagePath) => {
        const stmt = getDb().prepare(`
            UPDATE hairstyles
            SET previewImagePath = ?,
                previewGeneratedAt = CURRENT_TIMESTAMP,
                previewGenerationStatus = 'generated'
            WHERE styleId = ?
        `);
        return stmt.run(imagePath, styleId);
    },

    getMissingPreviews: (genderType) => {
        const stmt = getDb().prepare(`
            SELECT * FROM hairstyles
            WHERE genderType = ?
              AND (previewGenerationStatus != 'generated' OR previewGenerationStatus IS NULL)
            ORDER BY styleId
        `);
        return stmt.all(genderType);
    },

    getAllMissingPreviews: () => {
        const stmt = getDb().prepare(`
            SELECT * FROM hairstyles
            WHERE previewGenerationStatus != 'generated' OR previewGenerationStatus IS NULL
            ORDER BY genderType, styleId
        `);
        return stmt.all();
    },

    markPreviewGenerationFailed: (styleId, error) => {
        const stmt = getDb().prepare(`
            UPDATE hairstyles
            SET previewGenerationStatus = 'failed'
            WHERE styleId = ?
        `);
        console.error(`❌ Failed to generate preview for ${styleId}:`, error);
        return stmt.run(styleId);
    },

    getPreviewGenerationStats: () => {
        const stmt = getDb().prepare(`
            SELECT
                genderType,
                COUNT(*) as total,
                SUM(CASE WHEN previewGenerationStatus = 'generated' THEN 1 ELSE 0 END) as generated,
                SUM(CASE WHEN previewGenerationStatus = 'pending' OR previewGenerationStatus IS NULL THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN previewGenerationStatus = 'failed' THEN 1 ELSE 0 END) as failed
            FROM hairstyles
            GROUP BY genderType
        `);
        const byGender = stmt.all();

        const totalStmt = getDb().prepare(`
            SELECT
                COUNT(*) as total,
                SUM(CASE WHEN previewGenerationStatus = 'generated' THEN 1 ELSE 0 END) as generated,
                SUM(CASE WHEN previewGenerationStatus = 'pending' OR previewGenerationStatus IS NULL THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN previewGenerationStatus = 'failed' THEN 1 ELSE 0 END) as failed
            FROM hairstyles
        `);
        const overall = totalStmt.get();

        return {
            byGender,
            ...overall,
            byGender: byGender.reduce((acc, item) => {
                acc[item.genderType] = {
                    total: item.total,
                    generated: item.generated,
                    pending: item.pending,
                    failed: item.failed
                };
                return acc;
            }, {})
        };
    }
};

// CRUD Operations for Ratings
const ratingOps = {
    getByCustomer: (customerId) => {
        return getDb().prepare(`
      SELECT r.*, h.name as hairstyleName 
      FROM ratings r 
      LEFT JOIN hairstyles h ON r.styleId = h.styleId 
      WHERE r.customerId = ? 
      ORDER BY r.date DESC
    `).all(customerId);
    },

    create: (rating) => {
        const stmt = getDb().prepare(`
      INSERT INTO ratings (customerId, styleId, stars, notes)
      VALUES (?, ?, ?, ?)
    `);
        return stmt.run(rating.customerId, rating.styleId, rating.stars, rating.notes || '');
    },

    getAverageByStyle: (styleId) => {
        return getDb().prepare(
            'SELECT AVG(stars) as avgRating, COUNT(*) as totalRatings FROM ratings WHERE styleId = ?'
        ).get(styleId);
    }
};

// CRUD Operations for Visits
const visitOps = {
    getByCustomer: (customerId) => {
        return getDb().prepare(`
      SELECT v.*, h.name as hairstyleName 
      FROM visits v 
      LEFT JOIN hairstyles h ON v.styleId = h.styleId 
      WHERE v.customerId = ? 
      ORDER BY v.visitDate DESC
    `).all(customerId);
    },

    create: (visit) => {
        const stmt = getDb().prepare(`
      INSERT INTO visits (customerId, styleId, hairColor, generatedImagePath, confirmed)
      VALUES (?, ?, ?, ?, ?)
    `);
        return stmt.run(
            visit.customerId,
            visit.styleId,
            visit.hairColor,
            visit.generatedImagePath || null,
            visit.confirmed ? 1 : 0
        );
    },

    confirm: (visitId) => {
        return getDb().prepare('UPDATE visits SET confirmed = 1 WHERE id = ?').run(visitId);
    }
};

// Get unsynced records for cloud backup
function getUnsyncedRecords() {
    const db = getDb();
    return {
        customers: db.prepare('SELECT * FROM customers WHERE synced = 0').all(),
        hairstyles: db.prepare('SELECT * FROM hairstyles WHERE synced = 0').all(),
        ratings: db.prepare('SELECT * FROM ratings WHERE synced = 0').all(),
        visits: db.prepare('SELECT * FROM visits WHERE synced = 0').all()
    };
}

// Mark records as synced
function markAsSynced(table, ids) {
    if (!ids.length) return;
    const db = getDb();
    const idField = table === 'ratings' || table === 'visits' ? 'id' :
        table === 'customers' ? 'customerId' : 'styleId';
    const placeholders = ids.map(() => '?').join(',');
    db.prepare(`UPDATE ${table} SET synced = 1 WHERE ${idField} IN (${placeholders})`).run(...ids);
}

module.exports = {
    getDb,
    initDatabase,
    customerOps,
    hairstyleOps,
    ratingOps,
    visitOps,
    getUnsyncedRecords,
    markAsSynced
};
