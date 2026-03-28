const { execFile } = require("child_process");

router.post("/predict", (req, res) => {
  execFile(
    "python",
    ["../../aqi_ml_service/predict.py", JSON.stringify(req.body)],
    (err, stdout) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(JSON.parse(stdout));
    }
  );
});

module.exports = router;
