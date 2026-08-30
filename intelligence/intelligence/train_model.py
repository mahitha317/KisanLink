# ============================================================
# KISANLINK - ML FAIR PRICE PREDICTION
# ============================================================

import pandas as pd
import numpy as np
import joblib

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score


# ============================================================
# 1. LOAD DATA
# ============================================================

DATA_FILE = "intelligence/intelligence/agmarknet_india_historical_prices_2024_2025.csv"

print("Loading dataset...")

df = pd.read_csv(DATA_FILE)

print(f"Rows loaded: {len(df):,}")


# ============================================================
# 2. CLEAN COLUMN NAMES
# ============================================================

df.columns = [
    column.strip()
    for column in df.columns
]


# ============================================================
# 3. CONVERT DATE
# ============================================================

df["Price Date"] = pd.to_datetime(
    df["Price Date"],
    errors="coerce"
)


# Remove invalid dates
df = df.dropna(subset=["Price Date"])


# ============================================================
# 4. CREATE DATE FEATURES
# ============================================================

df["Year"] = df["Price Date"].dt.year
df["Month"] = df["Price Date"].dt.month
df["Day"] = df["Price Date"].dt.day
df["DayOfWeek"] = df["Price Date"].dt.dayofweek


# ============================================================
# 5. REMOVE INVALID PRICES
# ============================================================

target = "Modal Price (Rs./Quintal)"

df = df.dropna(
    subset=[target]
)

df = df[
    df[target] > 0
]


# ============================================================
# 6. SELECT FEATURES
# ============================================================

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

X = df[features]

y = df[target]


# ============================================================
# 7. TRAIN / TEST SPLIT
# ============================================================

print("Splitting data...")

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42
)

print(f"Training rows: {len(X_train):,}")
print(f"Testing rows:  {len(X_test):,}")


# ============================================================
# 8. CATEGORICAL FEATURES
# ============================================================

categorical_features = [
    "State",
    "District Name",
    "Market Name",
    "Commodity",
    "Variety",
    "Grade"
]

numeric_features = [
    "Year",
    "Month",
    "Day",
    "DayOfWeek"
]


# ============================================================
# 9. PREPROCESSING
# ============================================================

preprocessor = ColumnTransformer(
    transformers=[
        (
            "categorical",
            OneHotEncoder(
                handle_unknown="ignore"
            ),
            categorical_features
        ),

        (
            "numeric",
            "passthrough",
            numeric_features
        )
    ]
)


# ============================================================
# 10. ML MODEL
# ============================================================

model = RandomForestRegressor(
    n_estimators=100,
    max_depth=20,
    random_state=42,
    n_jobs=-1
)


# ============================================================
# 11. CREATE PIPELINE
# ============================================================

pipeline = Pipeline(
    steps=[
        (
            "preprocessor",
            preprocessor
        ),

        (
            "model",
            model
        )
    ]
)


# ============================================================
# 12. TRAIN
# ============================================================

print("\nTraining ML model...")

pipeline.fit(
    X_train,
    y_train
)

print("Training completed!")


# ============================================================
# 13. TEST MODEL
# ============================================================

print("\nEvaluating model...")

predictions = pipeline.predict(
    X_test
)


# ============================================================
# 14. METRICS
# ============================================================

mae = mean_absolute_error(
    y_test,
    predictions
)

rmse = np.sqrt(
    mean_squared_error(
        y_test,
        predictions
    )
)

r2 = r2_score(
    y_test,
    predictions
)


print("\n==============================")
print("       MODEL PERFORMANCE")
print("==============================")

print(
    f"MAE  : ₹{mae:.2f} / quintal"
)

print(
    f"RMSE : ₹{rmse:.2f} / quintal"
)

print(
    f"R²   : {r2:.4f}"
)

print("==============================")


# ============================================================
# 15. SAVE MODEL
# ============================================================

MODEL_FILE = "intelligence/kisanlink_price_model.pkl"

joblib.dump(
    pipeline,
    MODEL_FILE
)

print(
    f"\nModel saved to: {MODEL_FILE}"
)


# ============================================================
# 16. SHOW SAMPLE PREDICTIONS
# ============================================================

print("\nSample predictions:")

sample = X_test.head(10)

sample_predictions = pipeline.predict(
    sample
)

for i in range(
    min(10, len(sample))
):

    actual = y_test.iloc[i]
    predicted = sample_predictions[i]

    print(
        f"Actual: ₹{actual:.0f}/quintal "
        f"| Predicted: ₹{predicted:.0f}/quintal"
    )


print("\nML PRICE MODEL READY!")