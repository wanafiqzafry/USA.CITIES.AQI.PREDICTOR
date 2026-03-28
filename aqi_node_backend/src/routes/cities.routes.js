const express = require("express");
const router = express.Router();
const connectDB = require("../db");

router.get("/", async (req, res) => {
  try {
    const db = await connectDB();
    const cities = await db
      .collection("daily_aqi")
      .distinct("city");

    res.json(cities);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
