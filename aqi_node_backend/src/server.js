
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const pollutantMeanRoutes = require("./routes/pollutant.mean.routes");

const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map(origin => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || !allowedOrigins.length || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Blocked by CORS"));
  }
}));
app.use(express.json());

// ROUTES
app.use("/api/cities", require("./routes/cities.routes"));
app.use("/api/aqi", require("./routes/aqi.trend.routes"));
app.use("/api", require("./routes/predict.routes"));
//app.use("/api/predict", require("./routes/predict.routes"));
//app.use("/api/predict", require("./routes/predict.routes"));
app.use("/api/pollutant/mean", pollutantMeanRoutes);


app.get("/test", (req, res) => {
  res.send("TEST OK");
});


// ROOT HEALTH CHECK
app.get("/", (req, res) => {
  res.json({
    status: "AQI Node backend running",
    endpoints: {
      cities: "/api/cities",
      trend: "/api/aqi/trend/:city",
      predict: "/api/predict/:city"
    }
  });
});

const PORT = process.env.PORT || 5056;
const HOST = "0.0.0.0";

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
