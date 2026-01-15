const { createClient } = require('@supabase/supabase-js');
const { getUnsyncedRecords, markAsSynced, getDb } = require('./database');

let supabase = null;

function getSupabase() {
    try {
        // Disable Supabase - only use Gemini API for AI generation
        if (!supabase && process.env.SUPABASE_URL && process.env.SUPABASE_KEY &&
            process.env.SUPABASE_URL !== 'your_supabase_project_url') {
            supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
        }
        return supabase;
    } catch (e) {
        console.error("Error creating Supabase client:", e);
        return null;
    }
}

function isOnline() {
    return !!getSupabase();
}

// Sync local changes to Supabase
async function syncToCloud() {
    try {
        const client = getSupabase();
        if (!client) {
            console.log('⚠️ Supabase not configured, skipping cloud sync');
            return { success: false, reason: 'not_configured' };
        }
        const unsynced = getUnsyncedRecords();
        let syncedCount = 0;

        // Sync customers
        if (unsynced.customers.length > 0) {
            const { error } = await client.from('customers').upsert(
                unsynced.customers.map(c => ({
                    ...c,
                    favoriteStyles: JSON.parse(c.favoriteStyles || '[]'),
                    blockedStyles: JSON.parse(c.blockedStyles || '[]')
                })),
                { onConflict: 'customerId' }
            );
            if (!error) {
                markAsSynced('customers', unsynced.customers.map(c => c.customerId));
                syncedCount += unsynced.customers.length;
            }
        }

        // Sync hairstyles
        if (unsynced.hairstyles.length > 0) {
            const { error } = await client.from('hairstyles').upsert(
                unsynced.hairstyles.map(h => ({
                    ...h,
                    compatibleFaceShapes: JSON.parse(h.compatibleFaceShapes || '[]')
                })),
                { onConflict: 'styleId' }
            );
            if (!error) {
                markAsSynced('hairstyles', unsynced.hairstyles.map(h => h.styleId));
                syncedCount += unsynced.hairstyles.length;
            }
        }

        // Sync ratings
        if (unsynced.ratings.length > 0) {
            const { error } = await client.from('ratings').upsert(unsynced.ratings);
            if (!error) {
                markAsSynced('ratings', unsynced.ratings.map(r => r.id));
                syncedCount += unsynced.ratings.length;
            }
        }

        // Sync visits
        if (unsynced.visits.length > 0) {
            const { error } = await client.from('visits').upsert(unsynced.visits);
            if (!error) {
                markAsSynced('visits', unsynced.visits.map(v => v.id));
                syncedCount += unsynced.visits.length;
            }
        }

        console.log(`☁️ Synced ${syncedCount} records to cloud`);
        return { success: true, syncedCount };
    } catch (error) {
        console.error('❌ Cloud sync failed:', error.message);
        return { success: false, error: error.message };
    }
}

// Restore from cloud backup (when local DB is lost)
async function restoreFromCloud() {
    const client = getSupabase();
    if (!client) {
        return { success: false, reason: 'not_configured' };
    }

    try {
        const db = getDb();
        let restoredCount = 0;

        // Restore customers
        const { data: customers } = await client.from('customers').select('*');
        if (customers?.length) {
            const stmt = db.prepare(`
        INSERT OR REPLACE INTO customers 
        (customerId, faceId, gender, favoriteStyles, blockedStyles, createdAt, updatedAt, synced)
        VALUES (?, ?, ?, ?, ?, ?, ?, 1)
      `);
            for (const c of customers) {
                stmt.run(c.customerId, c.faceId, c.gender,
                    JSON.stringify(c.favoriteStyles), JSON.stringify(c.blockedStyles),
                    c.createdAt, c.updatedAt);
            }
            restoredCount += customers.length;
        }

        // Restore hairstyles
        const { data: hairstyles } = await client.from('hairstyles').select('*');
        if (hairstyles?.length) {
            const stmt = db.prepare(`
        INSERT OR REPLACE INTO hairstyles 
        (styleId, name, genderType, compatibleFaceShapes, assetPath, description, synced)
        VALUES (?, ?, ?, ?, ?, ?, 1)
      `);
            for (const h of hairstyles) {
                stmt.run(h.styleId, h.name, h.genderType,
                    JSON.stringify(h.compatibleFaceShapes), h.assetPath, h.description);
            }
            restoredCount += hairstyles.length;
        }

        // Restore ratings
        const { data: ratings } = await client.from('ratings').select('*');
        if (ratings?.length) {
            const stmt = db.prepare(`
        INSERT OR REPLACE INTO ratings 
        (id, customerId, styleId, stars, date, notes, synced)
        VALUES (?, ?, ?, ?, ?, ?, 1)
      `);
            for (const r of ratings) {
                stmt.run(r.id, r.customerId, r.styleId, r.stars, r.date, r.notes);
            }
            restoredCount += ratings.length;
        }

        console.log(`📥 Restored ${restoredCount} records from cloud`);
        return { success: true, restoredCount };
    } catch (error) {
        console.error('❌ Cloud restore failed:', error.message);
        return { success: false, error: error.message };
    }
}

// Background sync scheduler (every 5 minutes)
let syncInterval = null;

function startSyncScheduler() {
    if (syncInterval) return;

    // Initial sync after 10 seconds
    setTimeout(() => syncToCloud(), 10000);

    // Then every 5 minutes
    syncInterval = setInterval(() => syncToCloud(), 5 * 60 * 1000);
}

function stopSyncScheduler() {
    if (syncInterval) {
        clearInterval(syncInterval);
        syncInterval = null;
    }
}

module.exports = {
    syncToCloud,
    restoreFromCloud,
    startSyncScheduler,
    stopSyncScheduler,
    isOnline
};
