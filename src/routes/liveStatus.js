// ===============================================================
// 🌍 Live Train Status API
// ===============================================================
import express from "express";
import fetch from "node-fetch";
import pool from "../db.js";

const router = express.Router();

// 🛰️ Pull and sync Amtrak + VIA Rail trains from Amtraker
router.get("/", async (req, res) => {
  try {
    const amtrakerURL = "https://api.amtraker.com/v2/trains";

    const response = await fetch(amtrakerURL, {
      headers: {
        "Accept": "application/json",
        "User-Agent": "Train-Manager/1.0"
      }
    });

    const data = await response.json();

    // Ensure top-level structure is valid
    if (!data || typeof data !== "object") {
      console.error("🚨 Invalid Amtraker data format:", data);
      return res.status(500).json({ error: "Invalid structure from Amtraker feed" });
    }

    let count = 0;

    // Iterate through each route key (2, 3, 4, 5, 6, 7, 8, 11, 14, etc.)
    for (const routeKey of Object.keys(data)) {
      const trains = data[routeKey];
      if (!Array.isArray(trains)) continue;

      for (const t of trains) {
        const train_number = t.trainNum?.toString();
        const route_name = t.routeName || "Unknown Route";
        const origin = t.origName || "Unknown";
        const destination = t.destName || "Unknown";
        const latitude = t.lat || null;
        const longitude = t.lon || null;
        const status = t.trainState || "Unknown";
        const direction = t.heading || null;

        // Filter for Amtrak West Coast + California region trains
        const isWestCoast =
          route_name.includes("Coast Starlight") ||
          route_name.includes("San Joaquin") ||
          route_name.includes("California Zephyr") ||
          route_name.includes("Pacific Surfliner") ||
          ["701", "702", "703", "704", "705", "706", "707", "708", "709",
           "710", "711", "712", "713", "714", "715", "716", "717", "718", "719",
           "720", "721", "722", "723", "724", "725", "726", "727", "728", "729"].includes(train_number);

        if (!isWestCoast) continue;

        await pool.query(`
          INSERT INTO drummac_ops.live_trains
            (train_number, latitude, longitude, status)
          VALUES ($1, $2, $3, $4)
          ON CONFLICT (train_number)
          DO UPDATE SET
            latitude = EXCLUDED.latitude,
            longitude = EXCLUDED.longitude,
            status = EXCLUDED.status,
            updated_at = NOW();
        `, [train_number, latitude, longitude, status]);

        await pool.query(`
          INSERT INTO drummac_ops.train_consists
            (train_number, route_name, origin, destination, direction)
          VALUES ($1, $2, $3, $4, $5)
          ON CONFLICT (train_number)
          DO UPDATE SET
            route_name = EXCLUDED.route_name,
            origin = EXCLUDED.origin,
            destination = EXCLUDED.destination,
            direction = EXCLUDED.direction,
            updated_at = NOW();
        `, [train_number, route_name, origin, destination, direction]);

        count++;
      }
    }

    res.json({
      updated: count,
      message: `✅ Synced ${count} trains from Amtraker (California & West Coast)`
    });

  } catch (err) {
    console.error("❌ LiveStatus Sync Error:", err);
    res.status(500).json({ error: "Failed to sync live data" });
  }
});

export default router;
