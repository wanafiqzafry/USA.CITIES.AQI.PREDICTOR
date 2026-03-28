const express = require("express");
const router = express.Router();
const connectDB = require("../db");

router.get("/trend/:city", async (req, res) => {
  const city = req.params.city.toLowerCase();
  const db = await connectDB();

  const data = await db
    .collection("daily_aqi")
    .find({ city })
    .sort({ date: -1 })
    .limit(7)
    .toArray();

  res.json(data.reverse());
});

module.exports = router;
