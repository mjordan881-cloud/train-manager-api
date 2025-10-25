// ===============================================================
// 🎛️ Trains Controller — Fetch all trains
// ===============================================================

import pool from '../config/db.js';

export const getTrains = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM drummac_ops.trains ORDER BY train_number;');
    res.json(result.rows);
  } catch (err) {
    console.error('❌ Error fetching trains:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
};
