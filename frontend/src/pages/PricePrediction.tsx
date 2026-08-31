import { useState } from "react";
import { useNavigate } from "react-router-dom";

export const PricePrediction = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    state: "",
    district: "",
    market: "",
    commodity: "",
    variety: "",
    grade: "",
    date: "",
  });

  const [prediction, setPrediction] = useState<{
    quintal?: number;
    kg?: number;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setPrediction(null);

    try {
      const response = await fetch(
        "http://localhost:4000/api/price/predict",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Price prediction failed"
        );
      }

     setPrediction({
  quintal: Number(data.predicted_price_quintal),
  kg: Number(data.predicted_price_kg),
});
    } catch (err: any) {
      setError(
        err.message || "Unable to get prediction"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
  <div
    style={{
      maxWidth: "800px",
      margin: "40px auto",
      padding: "20px",
    }}
  >

    <button
      type="button"
      onClick={() => navigate("/farmer-dashboard", { replace: true })}
      style={{
        marginBottom: "20px",
        padding: "10px 16px",
        border: "1px solid #ccc",
        borderRadius: "8px",
        background: "white",
        cursor: "pointer",
        fontWeight: "600",
      }}
    >
      ← Back to Dashboard
    </button>

    <h1>🌾 KisanLink Price Prediction</h1>

      <p>
        Get an estimated market price for your
        agricultural produce.
      </p>

      <form onSubmit={handleSubmit}>
        <input
          name="state"
          placeholder="State"
          value={form.state}
          onChange={handleChange}
          required
        />

        <input
          name="district"
          placeholder="District"
          value={form.district}
          onChange={handleChange}
          required
        />

        <input
          name="market"
          placeholder="Market"
          value={form.market}
          onChange={handleChange}
          required
        />

        <input
          name="commodity"
          placeholder="Crop / Commodity"
          value={form.commodity}
          onChange={handleChange}
          required
        />

        <input
          name="variety"
          placeholder="Variety"
          value={form.variety}
          onChange={handleChange}
          required
        />

        <input
          name="grade"
          placeholder="Grade"
          value={form.grade}
          onChange={handleChange}
          required
        />

        <input
          name="date"
          type="date"
          value={form.date}
          onChange={handleChange}
          required
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            marginTop: "20px",
            padding: "12px 25px",
            cursor: "pointer",
          }}
        >
          {loading
            ? "Predicting..."
            : "Predict Fair Price"}
        </button>
      </form>

      {error && (
        <div style={{ marginTop: "20px" }}>
          ❌ {error}
        </div>
      )}

      {prediction && (
        <div style={{ marginTop: "30px" }}>
          <h2>💰 Predicted Market Price</h2>

          <h3>
            ₹{prediction.quintal?.toFixed(2)} / quintal
          </h3>

          <h3>
            ₹{prediction.kg?.toFixed(2)} / kg
          </h3>
        </div>
      )}
    </div>
  );
};