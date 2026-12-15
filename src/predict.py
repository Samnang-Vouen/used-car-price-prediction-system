"""Predict a used car's price, its 90% range and the main factors behind it.

Usage (from the project root):

    from src.predict import load_bundle, predict

    bundle = load_bundle()          # once, at app start-up
    result = predict(bundle, {
        "brand": "Maruti", "model": "Swift", "vehicle_age": 5, "km_driven": 60000,
        "seller_type": "Individual", "fuel_type": "Petrol", "transmission_type": "Manual",
        "mileage": 22.0, "engine": 1248, "max_power": 75.0, "seats": 5,
    })

The SHAP logic is the same as section 8 of notebooks/used_car_price_prediction.ipynb.
Only load model files you created yourself: a joblib file can run code when loaded.
"""

from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import shap

DEFAULT_MODEL_PATH = Path(__file__).resolve().parent.parent / "models" / "best_model.joblib"


def load_bundle(path=DEFAULT_MODEL_PATH):
    """Load the bundle saved by the notebook and prepare the SHAP explainer once."""
    bundle = joblib.load(path)
    pipe = bundle["model"].regressor_
    bundle["_explainer"] = shap.TreeExplainer(pipe.named_steps["model"])

    # One-hot columns (e.g. fuel_type_Diesel) are added back to their original feature
    prep = pipe.named_steps["prep"]
    one_hot = next((cols for name, _, cols in prep.transformers_ if name == "small"), [])
    owner = []
    for name in prep.get_feature_names_out():
        name = name.split("__", 1)[1]
        owner.append(next((f for f in one_hot if name.startswith(f + "_")), name))
    bundle["_owner"] = owner
    return bundle


def check_input(bundle, car):
    """Return (errors, warnings). Errors block the prediction; warnings should be shown to the user."""
    errors, warnings = [], []
    options = bundle["options"]
    for f in bundle["features"]:
        if car.get(f) in (None, ""):
            errors.append(f"{f} is required")
    if errors:
        return errors, warnings

    models = options["models_by_brand"].get(car["brand"])
    if models is None:
        warnings.append(f"Brand '{car['brand']}' was not in the training data; the prediction is less reliable")
    elif car["model"] not in models:
        warnings.append(f"Model '{car['model']}' was not seen for {car['brand']}; the prediction is less reliable")
    for f in ("seller_type", "fuel_type", "transmission_type"):
        if car[f] not in options[f]:
            errors.append(f"{f} must be one of {options[f]}")

    for f, (low, high) in bundle["numeric_limits"].items():
        try:
            value = float(car[f])
        except (TypeError, ValueError):
            errors.append(f"{f} must be a number")
            continue
        if value < 0:
            errors.append(f"{f} cannot be negative")
        elif not low <= value <= high:
            warnings.append(f"{f} = {value:g} is outside the training range {low:g} to {high:g}; "
                            "the prediction is less reliable")
    return errors, warnings


def defaults_for(bundle, model):
    """Typical mileage, engine, max_power and seats for a model, to pre-fill the form (None if unknown)."""
    return bundle.get("defaults_by_model", {}).get(model)


def predict(bundle, car, top=None):
    """Predict one car.

    Returns {"price", "range", "factors", "warnings"}. factors are sorted by size; effect_pct is how much
    that feature changes the price compared with an average car (e.g. -18.2 means about 18% lower).
    Raises ValueError if the input is invalid.
    """
    errors, warnings = check_input(bundle, car)
    if errors:
        raise ValueError("; ".join(errors))

    features = bundle["features"]
    row = pd.DataFrame([{f: car[f] for f in features}])
    for f in bundle["numeric_limits"]:
        row[f] = row[f].astype(float)

    price = float(bundle["model"].predict(row)[0])
    price_range = [price * np.exp(bundle["range_log_low"]), price * np.exp(bundle["range_log_high"])]

    # SHAP values are in log(price); exp(value) - 1 turns each into a percent change
    pipe = bundle["model"].regressor_
    values = bundle["_explainer"].shap_values(pipe.named_steps["prep"].transform(row))
    per_feature = pd.Series(values[0], index=bundle["_owner"]).groupby(level=0).sum()[features]
    factors = [
        {"feature": f, "value": car[f], "effect_pct": round(float((np.exp(v) - 1) * 100), 1)}
        for f, v in per_feature.items()
    ]
    factors.sort(key=lambda x: abs(x["effect_pct"]), reverse=True)

    return {
        "price": round(price),
        "range": [round(price_range[0]), round(price_range[1])],
        "factors": factors[:top] if top else factors,
        "warnings": warnings,
    }


if __name__ == "__main__":
    import json

    b = load_bundle()
    example = {"brand": "Maruti", "model": "Swift", "vehicle_age": 5, "km_driven": 60000,
               "seller_type": "Individual", "fuel_type": "Petrol", "transmission_type": "Manual",
               **defaults_for(b, "Swift")}
    print(json.dumps(predict(b, example, top=5), indent=2))
