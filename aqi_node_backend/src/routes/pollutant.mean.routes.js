console.log("✅ pollutant.mean.routes.js LOADED");

const express = require("express");
const router = express.Router();
const connectDB = require("../db");

router.get("/:city", async (req, res) => {
  try {
    const city = req.params.city.toLowerCase();
    const db = await connectDB();

    const data = await db
      .collection("pollutant_mean")
      .find({ city: { $regex: `^${city}$`, $options: "i" } })
      .sort({ date: -1 })
      .limit(7)
      .toArray();

    res.json(data.reverse());
  } catch (err) {
    console.error("❌ Pollutant mean error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
