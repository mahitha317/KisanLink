import pandas as pd
import joblib


# Load trained model
MODEL_FILE = "intelligence/intelligence/kisanlink_price_model.pkl"
model = joblib.load(MODEL_FILE)


print("\n================================")
print("       KISANLINK PRICE AI")
print("================================")


# Get farmer details
state = input("State: ")
district = input("District: ")
market = input("Market: ")
commodity = input("Crop/Commodity: ")
variety = input("Variety: ")
grade = input("Grade: ")
date = input("Date (YYYY-MM-DD): ")


# Convert date
date = pd.to_datetime(date)

# Create input for ML model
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


# Predict
predicted_price = model.predict(input_data)[0]


# Convert quintal → kg
price_per_kg = predicted_price / 100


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