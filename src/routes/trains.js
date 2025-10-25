// ===============================================================
// 🚆 /api/trains Route — Drummac Train Manager
// ===============================================================

import express from 'express';
import { getTrains } from '../controllers/trainsController.js';

const router = express.Router();

// GET all trains
router.get('/', getTrains);

export default router;
