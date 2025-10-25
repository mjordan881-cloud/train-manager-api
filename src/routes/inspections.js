import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from '../config/db.js';

const router = express.Router();

// directory setup
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, '../uploads');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + file.originalname;
    cb(null, unique);
  },
});
const upload = multer({ storage });

// POST /api/inspections/upload
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const { train_number, file_type } = req.body;
    const file = req.file;

    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    // 1️⃣ Get the train_id
    const trainResult = await pool.query(
      'SELECT id FROM drummac_ops.trains WHERE train_number = $1',
      [train_number]
    );
    if (trainResult.rowCount === 0)
      return res.status(404).json({ error: 'Train not found' });

    const train_id = trainResult.rows[0].id;

    // 2️⃣ Find or create a daily inspection for this train
    let inspectionResult = await pool.query(
      `SELECT id FROM drummac_ops.train_inspections
       WHERE train_id = $1 AND inspection_date = CURRENT_DATE`,
      [train_id]
    );

    let inspection_id;
    if (inspectionResult.rowCount === 0) {
      const newInspection = await pool.query(
        `INSERT INTO drummac_ops.train_inspections
         (train_id, inspection_date, performed_by, shift, status)
         VALUES ($1, CURRENT_DATE, NULL, 'Day', 'incomplete')
         RETURNING id`,
        [train_id]
      );
      inspection_id = newInspection.rows[0].id;
      console.log(`🆕 Created new inspection record for train ${train_number}`);
    } else {
      inspection_id = inspectionResult.rows[0].id;
      console.log(`✅ Found existing inspection record for train ${train_number}`);
    }

    // 3️⃣ Insert file metadata linked to that inspection
    const result = await pool.query(
      `INSERT INTO drummac_ops.inspection_files
       (inspection_id, file_type, filename, uploaded_by)
       VALUES ($1, $2, $3, NULL)
       RETURNING id`,
      [inspection_id, file_type, file.filename]
    );

    console.log(`✅ Upload received: ${file.filename}`);

    res.json({
      message: 'Inspection file uploaded successfully',
      filename: file.filename,
      inspection_id,
      record_id: result.rows[0].id,
    });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/inspections/train/:train_number
router.get('/train/:train_number', async (req, res) => {
  try {
    const { train_number } = req.params;

    // 1️⃣ Find the train ID
    const trainResult = await pool.query(
      'SELECT id FROM drummac_ops.trains WHERE train_number = $1',
      [train_number]
    );
    if (trainResult.rowCount === 0)
      return res.status(404).json({ error: 'Train not found' });

    const train_id = trainResult.rows[0].id;

    // 2️⃣ Get all inspections for that train
    const inspections = await pool.query(
      `SELECT id, inspection_date, shift, status, created_at
       FROM drummac_ops.train_inspections
       WHERE train_id = $1
       ORDER BY inspection_date DESC`,
      [train_id]
    );

    // 3️⃣ For each inspection, get the uploaded files
    const data = [];
    for (const insp of inspections.rows) {
      const files = await pool.query(
        `SELECT id, file_type, filename, uploaded_at
         FROM drummac_ops.inspection_files
         WHERE inspection_id = $1
         ORDER BY uploaded_at DESC`,
        [insp.id]
      );
      data.push({
        inspection_id: insp.id,
        inspection_date: insp.inspection_date,
        shift: insp.shift,
        status: insp.status,
        files: files.rows,
      });
    }

    res.json({
      train_number,
      inspection_count: data.length,
      inspections: data,
    });
  } catch (err) {
    console.error('Fetch inspections error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});


export default router;
