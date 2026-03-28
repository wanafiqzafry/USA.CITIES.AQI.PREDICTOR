
const express = require("express");
const axios = require("axios");
const connectDB = require("../db");

const router = express.Router();
const ML_BASE = process.env.ML_BASE || "http://127.0.0.1:8000";

console.log("predict.routes.js loaded");

async function requestPrediction(payload) {
  const response = await axios.post(`${ML_BASE}/predict`, payload, {
    timeout: 10000
  });

  return response.data;
}

router.post("/predict/:city", async (req, res) => {
  try {
    const city = req.params.city.toLowerCase();
    const db = await connectDB();

    const docs = await db
      .collection("model_features")
      .find({ city })
      .sort({ date: -1 })
      .limit(1)
      .toArray();

    if (!docs.length) {
      return res.status(404).json({ error: "No model features found" });
    }

    const prediction = await requestPrediction(docs[0]);
    return res.json(prediction);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/predict/top10", async (req, res) => {
  try {
    const db = await connectDB();

    // Get latest features per city
    const cities = await db
      .collection("model_features")
      .aggregate([
        { $sort: { date: -1 } },
        {
          $group: {
            _id: "$city",
            doc: { $first: "$$ROOT" }
          }
        }
      ])
      .toArray();

    const results = [];

    for (const item of cities) {
      try {
        const parsed = await requestPrediction(item.doc);
        results.push({
          city: item._id,
          predicted_aqi: Math.round(parsed.predicted_aqi)
        });
      } catch (error) {
        console.warn(`Prediction failed for ${item._id}:`, error.message);
      }
    }

    // Sort & return top 10
    results.sort((a, b) => b.predicted_aqi - a.predicted_aqi);

    res.json(results.slice(0, 10));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});




module.exports = router;
