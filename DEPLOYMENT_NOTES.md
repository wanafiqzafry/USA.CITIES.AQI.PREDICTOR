# AQI Deployment Notes

Request flow:

`aqi_frontend` on Vercel -> `aqi_node_backend` on Render -> `aqi_ml_service` on Render

## Render services

You can deploy from the root `render.yaml`, or create the two services manually:

### 1. `aqi-ml-service`

- Root directory: `aqi_ml_service`
- Runtime: `Python 3`
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn predict:app --host 0.0.0.0 --port $PORT`

Environment variables:

- `PORT=8000`

Health check:

- `GET /`

### 2. `aqi-node-backend`

- Root directory: `aqi_node_backend`
- Runtime: `Node`
- Build command: `npm install`
- Start command: `npm start`

Environment variables:

- `PORT=10000`
- `MONGO_URI=<your MongoDB URI>`
- `DB_NAME=air_quality`
- `ML_BASE=https://your-ml-service.onrender.com`
- `CORS_ORIGIN=https://your-frontend.vercel.app`

Health check:

- `GET /`

## Vercel frontend

The frontend is a Create React App project, so the API base URL must use:

- `REACT_APP_API_BASE=https://your-node-backend.onrender.com`

After updating the Vercel environment variable, redeploy the frontend so the new value is baked into the build.

## Integration checklist

1. Deploy `aqi-ml-service` to Render and copy its public URL.
2. Deploy `aqi-node-backend` to Render with `ML_BASE` set to the ML service URL.
3. In Vercel, set `REACT_APP_API_BASE` to the Node backend URL.
4. In Render, set `CORS_ORIGIN` to the exact Vercel frontend URL.
5. Redeploy both Render services and then redeploy Vercel.
