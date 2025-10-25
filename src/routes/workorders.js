// ===============================================================
// 🧾 /api/workorders Route — Drummac Train Manager
// ===============================================================

import express from 'express';
import {
  getWorkOrders,
  getWorkOrderById,
  createWorkOrder,
  updateWorkOrder
} from '../controllers/workOrdersController.js';

const router = express.Router();

router.get('/', getWorkOrders);
router.get('/:id', getWorkOrderById);
router.post('/', createWorkOrder);
router.patch('/:id', updateWorkOrder);

export default router;
