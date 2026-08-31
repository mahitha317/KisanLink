import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

type Option = {
  "District Name": string;
  "Market Name": string;
  Commodity: string;
  Variety: string;
  Grade: string;
  State: string;
};

export const PricePrediction = () => {
  const navigate = useNavigate();

  const [options, setOptions] = useState<Option[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(true);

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

  // Load prediction options
  useEffect(() => {
    const loadOptions = async () => {
      try {
        const response = await fetch(
          "http://localhost:4000/api/price/options"
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Could not load prediction options"
          );
        }

        setOptions(data);
      } catch (err: any) {
        setError(
          err.message || "Could not load prediction options"
        );
      } finally {
        setOptionsLoading(false);
      }
    };

    loadOptions();
  }, []);

  // Unique values helper
  const unique = (values: string[]) => {
    return [...new Set(values.filter(Boolean))];
  };

  // States
  const states = unique(
    options.map((item) => item.State)
  );

  // Districts based on selected state
  const districts = unique(
    options
      .filter((item) => item.State === form.state)
      .map((item) => item["District Name"])
  );

  // Markets based on state + district
  const markets = unique(
    options
      .filter(
        (item) =>
          item.State === form.state &&
          item["District Name"] === form.district
      )
      .map((item) => item["Market Name"])
  );

  // Commodities based on state + district + market
  const commodities = unique(
    options
      .filter(
        (item) =>
          item.State === form.state &&
          item["District Name"] === form.district &&
          item["Market Name"] === form.market
      )
      .map((item) => item.Commodity)
  );

  // Varieties based on selected location + commodity
  const varieties = unique(
    options
      .filter(
        (item) =>
          item.State === form.state &&
          item["District Name"] === form.district &&
          item["Market Name"] === form.market &&
          item.Commodity === form.commodity
      )
      .map((item) => item.Variety)
  );

  // Grades based on everything selected
  const grades = unique(
    options
      .filter(
        (item) =>
          item.State === form.state &&
          item["District Name"] === form.district &&
          item["Market Name"] === form.market &&
          item.Commodity === form.commodity &&
          item.Variety === form.variety
      )
      .map((item) => item.Grade)
  );

  // Handle dropdown changes
  const handleSelectChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    if (name === "state") {
      setForm({
        ...form,
        state: value,
        district: "",
        market: "",
        commodity: "",
        variety: "",
        grade: "",
      });
    } else if (name === "district") {
      setForm({
        ...form,
        district: value,
        market: "",
        commodity: "",
        variety: "",
        grade: "",
      });
    } else if (name === "market") {
      setForm({
        ...form,
        market: value,
        commodity: "",
        variety: "",
        grade: "",
      });
    } else if (name === "commodity") {
      setForm({
        ...form,
        commodity: value,
        variety: "",
        grade: "",
      });
    } else if (name === "variety") {
      setForm({
        ...form,
        variety: value,
        grade: "",
      });
    } else {
      setForm({
        ...form,
        [name]: value,
      });
    }
  };

  const handleDateChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setForm({
      ...form,
      date: e.target.value,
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
  <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 px-4 py-8">
    <div className="max-w-3xl mx-auto">

      {/* Back */}
      <button
        type="button"
        onClick={() =>
          navigate("/farmer-dashboard", { replace: true })
        }
        className="mb-6 inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-2.5 font-semibold text-gray-700 shadow-sm transition hover:border-green-500 hover:text-green-600"
      >
        ← Back to Dashboard
      </button>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-2xl">
            🌾
          </div>

          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              KisanLink Price Prediction
            </h1>

            <p className="text-gray-600">
              Get an estimated fair market price for your crop.
            </p>
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div className="rounded-2xl bg-white p-6 shadow-xl md:p-8">

        <div className="mb-6 rounded-xl bg-green-50 p-4">
          <h2 className="font-semibold text-green-800">
            📍 Select Market Details
          </h2>

          <p className="mt-1 text-sm text-green-700">
            Choose the available options from the dataset.
          </p>
        </div>

        {optionsLoading && (
          <div className="mb-6 rounded-lg bg-blue-50 p-4 text-blue-700">
            Loading available locations...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* State */}
          <div>
            <label className="mb-2 block font-semibold text-gray-800">
              State
            </label>

            <select
              name="state"
              value={form.state}
              onChange={handleSelectChange}
              required
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
            >
              <option value="">Select State</option>

              {states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>

          {/* District */}
          <div>
            <label className="mb-2 block font-semibold text-gray-800">
              District
            </label>

            <select
              name="district"
              value={form.district}
              onChange={handleSelectChange}
              disabled={!form.state}
              required
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 disabled:bg-gray-100 disabled:text-gray-400"
            >
              <option value="">Select District</option>

              {districts.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
          </div>

          {/* Market */}
          <div>
            <label className="mb-2 block font-semibold text-gray-800">
              Market
            </label>

            <select
              name="market"
              value={form.market}
              onChange={handleSelectChange}
              disabled={!form.district}
              required
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 disabled:bg-gray-100 disabled:text-gray-400"
            >
              <option value="">Select Market</option>

              {markets.map((market) => (
                <option key={market} value={market}>
                  {market}
                </option>
              ))}
            </select>
          </div>

          {/* Commodity */}
          <div>
            <label className="mb-2 block font-semibold text-gray-800">
              Crop / Commodity
            </label>

            <select
              name="commodity"
              value={form.commodity}
              onChange={handleSelectChange}
              disabled={!form.market}
              required
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 disabled:bg-gray-100 disabled:text-gray-400"
            >
              <option value="">Select Crop / Commodity</option>

              {commodities.map((commodity) => (
                <option key={commodity} value={commodity}>
                  {commodity}
                </option>
              ))}
            </select>
          </div>

          {/* Variety */}
          <div>
            <label className="mb-2 block font-semibold text-gray-800">
              Variety
            </label>

            <select
              name="variety"
              value={form.variety}
              onChange={handleSelectChange}
              disabled={!form.commodity}
              required
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 disabled:bg-gray-100 disabled:text-gray-400"
            >
              <option value="">Select Variety</option>

              {varieties.map((variety) => (
                <option key={variety} value={variety}>
                  {variety}
                </option>
              ))}
            </select>
          </div>

          {/* Grade */}
          <div>
            <label className="mb-2 block font-semibold text-gray-800">
              Grade
            </label>

            <select
              name="grade"
              value={form.grade}
              onChange={handleSelectChange}
              disabled={!form.variety}
              required
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 disabled:bg-gray-100 disabled:text-gray-400"
            >
              <option value="">Select Grade</option>

              {grades.map((grade) => (
                <option key={grade} value={grade}>
                  {grade}
                </option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="mb-2 block font-semibold text-gray-800">
              Prediction Date
            </label>

            <input
              name="date"
              type="date"
              value={form.date}
              onChange={handleDateChange}
              required
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />
          </div>

          {/* Predict Button */}
          <button
            type="submit"
            disabled={loading || optionsLoading}
            className="w-full rounded-xl bg-green-600 py-3.5 text-lg font-bold text-white shadow-md transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "🔄 Predicting..." : "💰 Predict Fair Price"}
          </button>
        </form>

        {/* Error */}
        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            ❌ {error}
          </div>
        )}

        {/* Prediction */}
        {prediction && (
          <div className="mt-8 rounded-2xl border border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 p-6 text-center">
            <div className="mb-2 text-3xl">
              💰
            </div>

            <h2 className="text-2xl font-bold text-gray-900">
              Predicted Market Price
            </h2>

            <p className="mt-1 text-gray-600">
              Estimated fair price based on the selected market details
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-gray-500">
                  Price per Quintal
                </p>

                <p className="mt-2 text-2xl font-bold text-green-600">
                  ₹{prediction.quintal?.toFixed(2)}
                </p>
              </div>

              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-gray-500">
                  Price per KG
                </p>

                <p className="mt-2 text-2xl font-bold text-green-600">
                  ₹{prediction.kg?.toFixed(2)}
                </p>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  </div>
);
};