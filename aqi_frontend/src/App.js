import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend
);

const API_BASE =
  process.env.REACT_APP_API_BASE ||
  process.env.VITE_API_BASE ||
  "http://127.0.0.1:5056";

/* ---------------- HELPERS ---------------- */

const toTitleCase = str =>
  str
    ? str.split(" ").map(w => w[0].toUpperCase() + w.slice(1)).join(" ")
    : "";

const formatDate = d =>
  new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });

/* ---------------- AQI LEVELS ---------------- */

const AQI_LEVELS = [
  {
    "max": 50,
    "label": "Good",
    "color": "#2e7d32",
    "range": "0–50",
    "general": "Air quality is satisfactory. Outdoor activities are safe.",
    "sensitive": "No health risk."
  },
  {
    "max": 100,
    "label": "Moderate",
    "color": "#f9a825",
    "range": "51–100",
    "general": "Air quality is acceptable. Most people can continue outdoor activities.",
    "sensitive": "Sensitive individuals should reduce prolonged exertion."
  },
  {
    "max": 150,
    "label": "USG",
    "color": "#ef6c00",
    "range": "101–150",
    "general": "General public should be aware of symptoms.",
    "sensitive": "Limit outdoor exertion."
  },
  {
    "max": 200,
    "label": "Unhealthy",
    "color": "#c62828",
    "range": "151–200",
    "general": "Reduce prolonged outdoor exertion.",
    "sensitive": "Avoid outdoor activities."
  },
  {
    "max": 300,
    "label": "Very    Unhealthy",
    "color": "#6a1b9a",
    "range": "201–300",
    "general": "Avoid outdoor activities.",
    "sensitive": "Remain indoors."
  },
  {
    "max": 10000,
    "label": "Hazardous",
    "color": "#4a148c",
    "range": "301+",
    "general": "Health warnings of emergency conditions. Everyone should avoid outdoor activities.",
    "sensitive": "Remain indoors and follow medical advice."
  }
];

/* ---------------- POLLUTANTS ---------------- */

const POLLUTANTS = [
  {
    key: "pm2_5_mean",
    name: "PM2.5 (µg/m³)",
    color: "#455a64",
    limit: 15,
    source: "Vehicle emissions, wildfires, industrial combustion",
    risk: "Penetrates deep into lungs; increases heart and lung disease risk."
  },
  {
    key: "ozone_mean",
    name: "Ozone (µg/m³)",
    color: "#7b1fa2",
    limit: 70,
    source: "Sunlight reacting with vehicle exhaust",
    risk: "Irritates airways; worsens asthma and lung conditions."
  },
  {
    key: "pm10_mean",
    name: "PM10 (µg/m³)",
    color: "#5d4037",
    limit: 45,
    source: "Road dust, construction, agriculture",
    risk: "Causes coughing and airway irritation."
  },
  {
    key: "carbon_monoxide_mean",
    name: "CO (µg/m³)",
    color: "#2e7d32",
    limit: 4000,
    source: "Incomplete fuel combustion",
    risk: "Reduces oxygen delivery; causes dizziness and fatigue."
  },
  {
    key: "sulphur_dioxide_mean",
    name: "SO₂ (µg/m³)",
    color: "#ef6c00",
    limit: 75,
    source: "Power plants, industrial processes",
    risk: "Triggers asthma and breathing difficulty."
  },
  {
    key: "nitrogen_dioxide_mean",
    name: "NO₂ (µg/m³)",
    color: "#c62828",
    limit: 53,
    source: "Traffic emissions",
    risk: "Inflames lungs; increases respiratory infections."
  }
];

/* ---------------- APP ---------------- */

export default function App() {
  const [cities, setCities] = useState([]);
  const [city, setCity] = useState("");
  const [trend, setTrend] = useState([]);
  const [pollutants, setPollutants] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [top10, setTop10] = useState([]);
  const [top10Loading, setTop10Loading] = useState(true);


  useEffect(() => {
    fetch(`${API_BASE}/api/cities`)
      .then(r => r.json())
      .then(d => {
        setCities(d);
        setCity(d[0]);
      });
  }, []);

  useEffect(() => {
    if (!city) return;
    fetch(`${API_BASE}/api/aqi/trend/${city}`)
      .then(r => r.json())
      .then(setTrend);
  }, [city]);

  useEffect(() => {
    if (!city) return;
    fetch(`${API_BASE}/api/pollutant/mean/${city}`)
      .then(r => r.json())
      .then(setPollutants);
  }, [city]);

  useEffect(() => {
  setTop10Loading(true);

  fetch(`${API_BASE}/api/predict/top10`)
    .then(r => r.json())
    .then(d => {
      setTop10(d);
      setTop10Loading(false);
    })
    .catch(() => setTop10Loading(false));
}, []);


  const predictAQI = () => {
    setLoading(true);
    setPrediction(null);
    fetch(`${API_BASE}/api/predict/${city}`, { method: "POST" })
      .then(r => r.json())
      .then(d => {
        setPrediction(Math.round(d.predicted_aqi));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const level =
    prediction != null
      ? AQI_LEVELS.find(l => prediction <= l.max)
      : null;

  /* ---------------- CHART CONFIGS ---------------- */

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } }
  };

  const pollutantOptions = p => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        padding: 12,
        displayColors: false,
        bodyFont: { size: 11 },
        callbacks: {
          label: ctx => `Value: ${ctx.raw} µg/m³`,
          afterBody: () => [
            "",
            `Healthy limit: ${p.limit} µg/m³`,
            `Source: ${p.source}`,
            `Health risk: ${p.risk}`
          ]
        }
      }
    },
    scales: { y: { beginAtZero: true } }
  });

  const card = {
    background: "#fff",
    borderRadius: 12,
    padding: 20,
    boxShadow: "0 6px 14px rgba(0,0,0,0.08)"
  };

  return (
    <div style={{ padding: 24, background: "linear-gradient(#e6f2ff,#f5fbff)", position: "relative" }}>
      <h1>USA Cities AQI Predictor</h1>

      {/* AQI Reference Bar */}
      <div style={{ position: "absolute", top: 18, right: 24, width: 400 }}>
        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
          AQI Category Reference
        </div>
        <div style={{ display: "flex", height: 34, borderRadius: 8, overflow: "hidden" }}>
          {AQI_LEVELS.map(l => (
            <div key={l.label} style={{
              flex: 1,
              background: l.color,
              color: "#fff",
              fontSize: 10,
              fontWeight: 600,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              lineHeight: 1.1
            }}>
              <div>{l.range}</div>
              <div style={{ textAlign: "center" }}>
                {l.label === "Very Unhealthy"
                ? <>Very<br />Unhealthy</>
                : l.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* City selector */}
      <div style={{ ...card, marginBottom: 24 }}>
        <b>City:</b>{" "}
        <select value={city} onChange={e => setCity(e.target.value)}>
          {cities.map(c => (
            <option key={c} value={c}>{toTitleCase(c)}</option>
          ))}
        </select>
      </div>

      {/* AQI Trend + Prediction */}
      <div style={{ display: "grid",
        gridTemplateColumns: "2fr 1fr",
        gap: 24 }}>
        <div style={{ ...card, flex: 1 }}>
          <h2>AQI Trend (Last 7 Days)</h2>
          <div style={{ height: 260 }}>
            <Line
              data={{
                labels: trend.map(d => formatDate(d.date)),
                datasets: [{ data: trend.map(d => d.aqi), borderColor: "#1976d2", pointRadius: 4 }]
              }}
              options={chartOptions}
            />
          </div>
        </div>

        <div style={{ ...card, width: 360 }}>
          <h2>Predict Today’s AQI</h2>
          <button onClick={predictAQI} disabled={loading}>
            {loading ? "Predicting..." : "Predict AQI"}
          </button>

          {prediction && level && (
            <div style={{ marginTop: 16 }}>
              <h3>Predicted AQI: {prediction}</h3>
              <div style={{
                background: level.color,
                color: "#fff",
                padding: "6px 12px",
                borderRadius: 12,
                display: "inline-block",
                marginBottom: 12
              }}>
                {level.label}
              </div>
              <p><b>General Population:</b> {level.general}</p>
              <p><b>Sensitive Groups:</b> {level.sensitive}</p>
            </div>
          )}
        </div>
      </div>

      {/* Pollutants */}
      <h2 style={{ marginTop: 40 }}>Historical Pollutant Trend</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 24 }}>
        {POLLUTANTS.map(p => (
          <div key={p.key} style={card}>
            <h4>{p.name}</h4>
            <div style={{ height: 220 }}>
              <Line
                data={{
                  labels: pollutants.map(d => formatDate(d.date)),
                  datasets: [
                    { data: pollutants.map(d => d[p.key]), borderColor: p.color },
                    { data: pollutants.map(() => p.limit), borderColor: "#d32f2f", borderDash: [6, 6] }
                  ]
                }}
                options={pollutantOptions(p)}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Top 10 */}
      <h2 style={{ marginTop: 50 }}>Top 10 Predicted Most Polluted Cities (Today)</h2>
      <div style={{ ...card, height: 320 }}>
         {top10Loading ? (
    <div
      style={{
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#666",
        fontSize: 14
      }}
    >
      Loading top 10 polluted cities…
    </div>
  ) : (
        <Bar
          data={{
            labels: top10.map(d => toTitleCase(d.city)),
            datasets: [{ data: top10.map(d => d.predicted_aqi), backgroundColor: "#f9a825" }]
          }}
          options={chartOptions}
        />
        )}</div>
    </div>
  );
}
