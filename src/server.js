// ===============================================================
// 🚆 Drummac Train Manager API
// Version 1.0 — Backend Server
// Author: Michael D. Jordan, Drummac Inc.
// ===============================================================

import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import pool from './config/db.js';
import cron from 'node-cron';
console.log("🧭 Routes loaded:", { trainsRouter, workOrdersRouter });
import { runPurge } from './utils/purge.js';
import inspectionsRouter from './routes/inspections.js';
import auditLogsRouter from './routes/auditLogs.js';
import consistRouter from './routes/consists.js';
import liveStatusRouter from './routes/liveStatus.js';


dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(helmet());

// Serve uploaded inspection files publicly
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use((req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://unpkg.com; style-src 'self' 'unsafe-inline' https://unpkg.com; img-src 'self' data: https://*"
  );
  next();
});

// Health check route
app.get('/', (req, res) => {
  res.send('🚆 Drummac Train Manager API is running');
});

// Import routes (to be added later)
import trainsRouter from './routes/trains.js';
import workOrdersRouter from './routes/workOrders.js';
import inspectionSummaryRouter from './routes/inspectionSummary.js';
app.use('/api/inspections', inspectionSummaryRouter);
app.use(express.static('src/public'));
app.use('/api/trains', trainsRouter);
app.use('/api/workorders', workOrdersRouter);
app.use('/api/inspections', inspectionsRouter);
app.use('/api/auditlogs', auditLogsRouter);
app.use('/api/consists', consistRouter);
app.use('/api/livestatus', liveStatusRouter);




// Schedule daily purge job at 6 AM
cron.schedule('0 6 * * *', async () => {
  await runPurge();
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
