from pathlib import Path
import pandas as pd
import json


BASE_DIR = Path(__file__).resolve().parents[2]

DATA_FILE = (
    BASE_DIR
    / "intelligence"
    / "intelligence"
    / "agmarknet_india_historical_prices_2024_2025.csv"
)
try:
    df = pd.read_csv(
        DATA_FILE,
        usecols=[
            "State",
            "District Name",
            "Market Name",
            "Commodity",
            "Variety",
            "Grade"
        ]
    )

    df = df.fillna("")

    # Remove completely empty rows
    df = df[
        (df["State"] != "") &
        (df["District Name"] != "") &
        (df["Market Name"] != "") &
        (df["Commodity"] != "")
    ]

    # Remove duplicate combinations
    df = df.drop_duplicates()

    result = df.to_dict(orient="records")

    print(json.dumps(result))

except Exception as e:
    print(json.dumps({
        "error": str(e)
    }))