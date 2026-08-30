import sys
import json
import os
import pandas as pd
import joblib


# ============================================================
# KISANLINK - AI PRICE PREDICTION API
# ============================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_FILE = os.path.join(
    BASE_DIR,
    "kisanlink_price_model.pkl"
)


# ============================================================
# LOAD MODEL
# ============================================================

try:
    model = joblib.load(MODEL_FILE)
except Exception as e:
    print(
        json.dumps({
            "error": f"Could not load ML model: {str(e)}"
        })
    )
    sys.exit(1)


# ============================================================
# READ JSON FROM NODE BACKEND
# ============================================================

try:
    input_data = json.loads(
        sys.stdin.read()
    )
except Exception as e:
    print(
        json.dumps({
            "error": f"Invalid JSON input: {str(e)}"
        })
    )
    sys.exit(1)


# ============================================================
# REQUIRED FIELDS
# ============================================================

required_fields = [
    "state",
    "district",
    "market",
    "commodity",
    "variety",
    "grade",
    "date"
]

for field in required_fields:

    if field not in input_data or not input_data[field]:

        print(
            json.dumps({
                "error": f"Missing field: {field}"
            })
        )

        sys.exit(1)


# ============================================================
# PARSE DATE
# ============================================================

date = pd.to_datetime(
    input_data["date"],
    errors="coerce"
)

if pd.isna(date):

    print(
        json.dumps({
            "error": "Invalid date. Use YYYY-MM-DD"
        })
    )

    sys.exit(1)


# ============================================================
# CREATE MODEL INPUT
# ============================================================

model_input = pd.DataFrame([{

    "State": str(
        input_data["state"]
    ).strip(),

    "District Name": str(
        input_data["district"]
    ).strip(),

    "Market Name": str(
        input_data["market"]
    ).strip(),

    "Commodity": str(
        input_data["commodity"]
    ).strip(),

    "Variety": str(
        input_data["variety"]
    ).strip(),

    "Grade": str(
        input_data["grade"]
    ).strip(),

    "Year": date.year,

    "Month": date.month,

    "Day": date.day,

    "DayOfWeek": date.dayofweek
}])


# ============================================================
# PREDICT
# ============================================================

try:

    predicted_price = float(
        model.predict(model_input)[0]
    )

except Exception as e:

    print(
        json.dumps({
            "error": f"Prediction failed: {str(e)}"
        })
    )

    sys.exit(1)


# ============================================================
# PRICE CONVERSION
# ============================================================

price_per_quintal = round(
    predicted_price,
    2
)

price_per_kg = round(
    predicted_price / 100,
    2
)


# ============================================================
# RETURN JSON TO NODE
# ============================================================

result = {

    "success": True,

    "predicted_price_quintal":
        price_per_quintal,

    "predicted_price_kg":
        price_per_kg
}


print(
    json.dumps(result)
)