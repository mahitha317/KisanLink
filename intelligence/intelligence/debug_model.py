import pandas as pd
import joblib

MODEL_FILE = "intelligence/intelligence/kisanlink_price_model.pkl"
DATA_FILE = "intelligence/intelligence/agmarknet_india_historical_prices_2024_2025.csv"

model = joblib.load(MODEL_FILE)

df = pd.read_csv(DATA_FILE)
df.columns = df.columns.str.strip()

df["Price Date"] = pd.to_datetime(df["Price Date"], errors="coerce")
df["Year"] = df["Price Date"].dt.year
df["Month"] = df["Price Date"].dt.month
df["Day"] = df["Price Date"].dt.day
df["DayOfWeek"] = df["Price Date"].dt.dayofweek

features = [
    "State",
    "District Name",
    "Market Name",
    "Commodity",
    "Variety",
    "Grade",
    "Year",
    "Month",
    "Day",
    "DayOfWeek"
]

rows = df[features].dropna().sample(10, random_state=100)

print("\nACTUAL INPUTS")
print("============================")

print(rows[
    ["State", "District Name", "Market Name",
     "Commodity", "Variety", "Grade"]
].to_string(index=False))

print("\nPREDICTIONS")
print("============================")

predictions = model.predict(rows)

for i, price in enumerate(predictions):
    print(f"Row {i+1}: ₹{price:.2f}")

print("\nUNIQUE PREDICTIONS:")
print(len(set(predictions)))