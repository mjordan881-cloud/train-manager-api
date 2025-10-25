import express from 'express';
import pool from '../db.js';

const router = express.Router();

// 🟢 Update or insert consist and sync live map
router.post('/update', async (req, res) => {
  try {
    const {
      train_number,
      lead_loco,
      cars,
      cab_car,
      notes,
      orientation,
      route_name,
      origin,
      destination,
      depart_time,
      arrive_time,
      direction,
      latitude,
      longitude,
      status
    } = req.body;

    // ✅ Insert or update train_consists table
    await pool.query(`
      INSERT INTO drummac_ops.train_consists
        (train_number, lead_loco, cars, cab_car, notes, orientation,
         route_name, origin, destination, depart_time, arrive_time, direction,
         latitude, longitude, status, updated_at)
      VALUES
        ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,NOW())
      ON CONFLICT (train_number)
      DO UPDATE SET
        lead_loco = EXCLUDED.lead_loco,
        cars = EXCLUDED.cars,
        cab_car = EXCLUDED.cab_car,
        notes = EXCLUDED.notes,
        orientation = EXCLUDED.orientation,
        route_name = EXCLUDED.route_name,
        origin = EXCLUDED.origin,
        destination = EXCLUDED.destination,
        depart_time = EXCLUDED.depart_time,
        arrive_time = EXCLUDED.arrive_time,
        direction = EXCLUDED.direction,
        latitude = EXCLUDED.latitude,
        longitude = EXCLUDED.longitude,
        status = EXCLUDED.status,
        updated_at = NOW()
    `, [
      train_number, lead_loco, cars, cab_car, notes, orientation,
      route_name, origin, destination, depart_time, arrive_time, direction,
      latitude, longitude, status
    ]);

    // 🗺️ Sync simplified live_trains map table
    await pool.query(`
      INSERT INTO drummac_ops.live_trains (train_number, latitude, longitude, status)
      VALUES ($1,$2,$3,$4)
      ON CONFLICT (train_number)
      DO UPDATE SET
        latitude = EXCLUDED.latitude,
        longitude = EXCLUDED.longitude,
        status = EXCLUDED.status
    `, [train_number, latitude, longitude, status]);

    res.json({ message: `✅ Consist for train ${train_number} updated successfully and live map synced.` });

  } catch (err) {
    console.error('❌ Error updating consist:', err);
    res.status(500).json({ error: 'Failed to update consist or live map' });
  }
});



export default router;
