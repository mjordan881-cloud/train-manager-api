// ===============================================================
// ⚙️ Work Orders Controller — Fetch, Create, and Update Work Orders
// ===============================================================

import pool from '../config/db.js';

// ===============================================================
// GET all work orders
// ===============================================================
export const getWorkOrders = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        wo.id,
        wo.wo_number,
        wo.title,
        wo.description,
        wo.status,
        wo.priority,
        wo.location,
        wo.reported_at,
        wo.closed_at,
        t.train_number,
        d.description AS defect_description
      FROM drummac_ops.work_orders wo
      LEFT JOIN drummac_ops.trains t ON wo.train_id = t.id
      LEFT JOIN drummac_ops.defects d ON wo.defect_code = d.code
      ORDER BY wo.reported_at DESC;
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('❌ Error fetching work orders:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
};

// ===============================================================
// GET single work order by ID
// ===============================================================
export const getWorkOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `
      SELECT 
        wo.id,
        wo.wo_number,
        wo.title,
        wo.description,
        wo.status,
        wo.priority,
        wo.location,
        wo.reported_at,
        wo.closed_at,
        t.train_number,
        d.description AS defect_description
      FROM drummac_ops.work_orders wo
      LEFT JOIN drummac_ops.trains t ON wo.train_id = t.id
      LEFT JOIN drummac_ops.defects d ON wo.defect_code = d.code
      WHERE wo.id = $1;
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Work order not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('❌ Error fetching work order by ID:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
};

// ===============================================================
// POST — Create new work order
// ===============================================================
export const createWorkOrder = async (req, res) => {
  try {
    const {
      train_number,
      title,
      description,
      defect_code,
      priority,
      location,
      reported_by
    } = req.body;

    if (!train_number || !title) {
      return res.status(400).json({ error: 'train_number and title are required' });
    }

    // Lookup train ID
    const trainResult = await pool.query(
      'SELECT id FROM drummac_ops.trains WHERE train_number = $1;',
      [train_number]
    );
    if (trainResult.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid train number' });
    }

    const train_id = trainResult.rows[0].id;
    const wo_number = `WO-${Date.now().toString().slice(-6)}`; // Example: WO-492817

    const result = await pool.query(
      `
      INSERT INTO drummac_ops.work_orders
        (wo_number, train_id, title, description, defect_code, status, priority, location, reported_by)
      VALUES
        ($1, $2, $3, $4, $5, 'open', $6, $7, $8)
      RETURNING *;
      `,
      [wo_number, train_id, title, description, defect_code, priority || 'medium', location, reported_by || null]
    );

    res.status(201).json({ message: 'Work order created', work_order: result.rows[0] });
  } catch (err) {
    console.error('❌ Error creating work order:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
};

// ===============================================================
// PATCH — Update or close work order
// ===============================================================
export const updateWorkOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, priority, description, closed_at } = req.body;

    const result = await pool.query(
      `
      UPDATE drummac_ops.work_orders
      SET
        status = COALESCE($1, status),
        priority = COALESCE($2, priority),
        description = COALESCE($3, description),
        closed_at = COALESCE($4, closed_at),
        updated_at = NOW()
      WHERE id = $5
      RETURNING *;
      `,
      [status, priority, description, closed_at, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Work order not found' });
    }

    res.json({ message: 'Work order updated', work_order: result.rows[0] });
  } catch (err) {
    console.error('❌ Error updating work order:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
};
