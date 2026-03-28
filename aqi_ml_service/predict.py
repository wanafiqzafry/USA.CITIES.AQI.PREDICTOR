import json
import sys
from pathlib import Path

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException

BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "model"

app = FastAPI(title="AQI ML Service")
model = joblib.load(MODEL_DIR / "aqi_model.joblib")
feature_order = joblib.load(MODEL_DIR / "feature_order.joblib")


def predict_aqi(payload: dict) -> dict:
    try:
        X = pd.DataFrame(
            [[float(payload[feature]) for feature in feature_order]],
            columns=feature_order,
        )
        pred = model.predict(X)[0]
        return {"predicted_aqi": round(float(pred), 2)}
    except KeyError as exc:
        raise ValueError(f"Missing feature: {exc.args[0]}") from exc
    except Exception as exc:
        raise ValueError(str(exc)) from exc


@app.get("/")
def healthcheck():
    return {
        "status": "AQI ML service running",
        "endpoints": {
            "predict": "/predict",
        },
    }


@app.post("/predict")
def predict(payload: dict):
    try:
        return predict_aqi(payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


def main():
    try:
        payload = json.loads(sys.argv[1])
        print(json.dumps(predict_aqi(payload)))
    except Exception as exc:
        print(json.dumps({"error": "Prediction failed", "details": str(exc)}))
        sys.exit(1)


if __name__ == "__main__":
    main()
