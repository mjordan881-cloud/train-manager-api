// ===============================================================
// 🧹 Purge Utility — Drummac Train Manager
// This script runs the 92-day archive and purge process manually
// ===============================================================

import pool from '../config/db.js';

export async function runPurge() {
  try {
    console.log('🧹 Running 92-day purge...');
    await pool.query('CALL drummac_ops.purge_old_records();');
    console.log('✅ Purge completed successfully');
  } catch (err) {
    console.error('❌ Purge failed:', err.message);
  }
}
