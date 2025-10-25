// ===============================================================
// 🚆 Drummac Train Manager – Inspection Summary API
// Fetches uploaded inspection forms, grouped by train/date
// ===============================================================

import express from "express";
import pool from "../config/db.js";

const router = express.Router();

// GET /api/inspections/list
router.get("/list", async (req, res) => {
  try {
    const { train_number, date } = req.query;

    let query = `
      SELECT 
        t.train_number,
        ti.inspection_date,
        ti.shift,
        u.name AS uploaded_by,
        ti.status,
        f.file_type,
        f.filename,
        f.uploaded_at
      FROM drummac_ops.train_inspections ti
      LEFT JOIN drummac_ops.trains t ON t.id = ti.train_id
      LEFT JOIN drummac_ops.inspection_files f ON f.inspection_id = ti.id
      LEFT JOIN drummac_ops.users u ON f.uploaded_by = u.id
      WHERE 1=1
    `;

    const params = [];

    if (train_number) {
      params.push(train_number);
      query += ` AND t.train_number = $${params.length}`;
    }

    if (date) {
      params.push(date);
      query += ` AND ti.inspection_date = $${params.length}`;
    }

    query += `
      ORDER BY ti.inspection_date DESC, t.train_number ASC, f.file_type ASC;
    `;

    const result = await pool.query(query, params);
    res.status(200).json(result.rows);
  } catch (err) {
    console.error("❌ Error fetching inspection summary:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
