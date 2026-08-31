import express from "express";
import { spawn } from "child_process";
import path from "path";

const router = express.Router();

// Use normal Python on Windows and the virtual-environment Python on Render/Linux.
const pythonCommand =
  process.platform === "win32"
    ? "python"
    : "/app/intelligence/.venv/bin/python";

// ============================================================
// AI PREDICTION OPTIONS
// ============================================================

router.get("/options", (req, res) => {
  const pythonScript = path.join(
    __dirname,
    "../../../intelligence/intelligence/options_api.py"
  );

  const python = spawn(pythonCommand, [pythonScript]);

  let output = "";
  let errorOutput = "";

  python.stdout.on("data", (data) => {
    output += data.toString();
  });

  python.stderr.on("data", (data) => {
    errorOutput += data.toString();
  });

  python.on("close", (code) => {
    if (code !== 0) {
      console.error("Options Python error:", errorOutput);

      return res.status(500).json({
        error: "Could not load prediction options",
      });
    }

    try {
      const result = JSON.parse(output);
      return res.json(result);
    } catch (error) {
      console.error("Invalid options response:", output);

      return res.status(500).json({
        error: "Invalid options response",
      });
    }
  });
});

// ============================================================
// AI PRICE PREDICTION
// ============================================================

router.post("/predict", (req, res) => {
  console.log("AI INPUT RECEIVED:", req.body);

  const {
    state,
    district,
    market,
    commodity,
    variety,
    grade,
    date,
  } = req.body;

  // Check required fields
  if (
    !state ||
    !district ||
    !market ||
    !commodity ||
    !variety ||
    !grade ||
    !date
  ) {
    return res.status(400).json({
      error: "All price prediction fields are required",
    });
  }

  // Path to Python prediction script
  const pythonScript = path.join(
    __dirname,
    "../../../intelligence/intelligence/predict_api.py"
  );

  // Start Python using the correct environment
  const python = spawn(pythonCommand, [pythonScript]);

  let output = "";
  let errorOutput = "";

  // Send farmer/crop details to Python
  python.stdin.write(
    JSON.stringify({
      state,
      district,
      market,
      commodity,
      variety,
      grade,
      date,
    })
  );

  python.stdin.end();

  // Receive prediction
  python.stdout.on("data", (data) => {
    output += data.toString();
  });

  // Receive Python errors
  python.stderr.on("data", (data) => {
    errorOutput += data.toString();
  });

  // Python finished
  python.on("close", (code) => {
    if (code !== 0) {
      console.error("Python error:", errorOutput);

      return res.status(500).json({
        error: "Price prediction failed",
        details: errorOutput,
      });
    }

    try {
      const result = JSON.parse(output);

      return res.json(result);
    } catch (error) {
      console.error("Invalid Python response:", output);

      return res.status(500).json({
        error: "Invalid prediction response",
      });
    }
  });
});

export default router;