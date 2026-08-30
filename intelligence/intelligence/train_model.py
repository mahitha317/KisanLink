import pandas as pd
import joblib


# ============================================================
# KISANLINK - PRICE PREDICTION
# ============================================================

MODEL_FILE = "intelligence/kisanlink_price_model.pkl"

DATA_FILE = (
    "intelligence/intelligence/"
    "agmarknet_india_historical_prices_2024_2025.csv"
)


# ============================================================
# LOAD MODEL
# ============================================================

print("Loading AI model...")

model = joblib.load(MODEL_FILE)

print("Model loaded successfully.")


# ============================================================
# LOAD DATA FOR VALIDATION
# ============================================================

print("Loading dataset...")

df = pd.read_csv(DATA_FILE)

# Clean column names
df.columns = df.columns.str.strip()


# ============================================================
# FUNCTION TO FIND EXACT DATASET VALUE
# ============================================================

def find_exact_value(column, user_value):

    user_value = str(user_value).strip().lower()

    values = df[column].dropna().unique()

    for value in values:

        if str(value).strip().lower() == user_value:
            return value

    return None


# ============================================================
# INPUT
# ============================================================

print("\n================================")
print("       KISANLINK PRICE AI")
print("================================")

state_input = input("State: ")
district_input = input("District: ")
market_input = input("Market: ")
commodity_input = input("Crop/Commodity: ")
variety_input = input("Variety: ")
grade_input = input("Grade: ")
date_input = input("Date (YYYY-MM-DD): ")


# ============================================================
# FIND EXACT VALUES
# ============================================================

state = find_exact_value(
    "State",
    state_input
)

district = find_exact_value(
    "District Name",
    district_input
)

market = find_exact_value(
    "Market Name",
    market_input
)

commodity = find_exact_value(
    "Commodity",
    commodity_input
)

variety = find_exact_value(
    "Variety",
    variety_input
)

grade = find_exact_value(
    "Grade",
    grade_input
)


# ============================================================
# VALIDATION
# ============================================================

if state is None:
    print("\n❌ State not found in dataset.")
    exit()

if district is None:
    print("\n❌ District not found in dataset.")
    exit()

if market is None:
    print("\n❌ Market not found in dataset.")
    exit()

if commodity is None:
    print("\n❌ Commodity not found in dataset.")
    exit()

if variety is None:
    print("\n❌ Variety not found in dataset.")
    exit()

if grade is None:
    print("\n❌ Grade not found in dataset.")
    exit()


# ============================================================
# DATE
# ============================================================

date = pd.to_datetime(
    date_input,
    errors="coerce"
)

if pd.isna(date):

    print("\n❌ Invalid date.")
    print("Use format: YYYY-MM-DD")
    exit()


# ============================================================
# CREATE FEATURES
# ============================================================

input_data = pd.DataFrame([{

    "State": state,

    "District Name": district,

    "Market Name": market,

    "Commodity": commodity,

    "Variety": variety,

    "Grade": grade,

    "Year": date.year,

    "Month": date.month,

    "Day": date.day,

    "DayOfWeek": date.dayofweek
}])


# ============================================================
# PREDICT
# ============================================================

predicted_price = model.predict(
    input_data
)[0]


price_per_kg = predicted_price / 100


# ============================================================
# OUTPUT
# ============================================================

print("\n================================")
print("       PRICE PREDICTION")
print("================================")

print(
    f"Predicted market price: "
    f"₹{predicted_price:.2f} / quintal"
)

print(
    f"Predicted market price: "
    f"₹{price_per_kg:.2f} / kg"
)

print("================================")