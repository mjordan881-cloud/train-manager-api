// ===============================================================
// 🚆 Drummac Train Manager – Audit Log Routes (Live Schema Version)
// ===============================================================

import express from 'express';
import pool from '../config/db.js';

const router = express.Router();

// GET: fetch recent audit log entries
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        id,
        table_name,
        operation,
        user_id,
        created_at,
        payload_after ->> 'train_number' AS train_number,
        payload_after ->> 'title' AS title,
        payload_after ->> 'description' AS description
      FROM drummac_ops.audit_logs
      ORDER BY created_at DESC
      LIMIT 20;
    `);

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('❌ Error fetching audit logs:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
