# Used Car Price Prediction System

Predicts the selling price of used cars from their specifications, with an estimated price range and an explanation of the main factors. Course project for Fundamental of Machine Learning (Team 7). See the [project proposal](Team7_ProjectProposal.pdf).

**Team:** Vorn Naratheany, Soy Chanratana, Vouen Samnang, Khen Chandarapisey, Pheng Lyming

## Structure

```
notebooks/used_car_price_prediction.ipynb   All data, EDA and model work
data/raw/                                   Kaggle CSV (not in git)
data/processed/                             Cleaned data (not in git)
models/best_model.joblib                    Trained model used by the web app (in git)
src/predict.py                              Prediction, price range and explanation for the web app
requirements.txt                            Python packages
```

Charts are shown inside the notebook.

The web app will be added in week 4.

## Web app inputs (for the frontend)

The model needs these **11 inputs**. Do not send `car_name` (it is just brand + model) or `selling_price` (that is what the model predicts).

| Field | Type | Form control | Allowed values / range in training data |
| --- | --- | --- | --- |
| `brand` | text | dropdown | 31 brands, e.g. Maruti, Hyundai, Honda |
| `model` | text | dropdown, filtered by `brand` | 119 models, e.g. Swift, City |
| `vehicle_age` | number (years) | number input | 0 to 29 |
| `km_driven` | number (km) | number input | 100 to 1,325,000 |
| `seller_type` | text | dropdown | Dealer, Individual, Trustmark Dealer |
| `fuel_type` | text | dropdown | CNG, Diesel, LPG, Petrol |
| `transmission_type` | text | dropdown / toggle | Automatic, Manual |
| `mileage` | number (km per litre) | number input, pre-filled | 4 to 33.54 |
| `engine` | number (CC) | number input, pre-filled | 793 to 6,592 |
| `max_power` | number (BHP) | number input, pre-filled | 38.4 to 626 |
| `seats` | number | dropdown, pre-filled | 2 to 9 |

Example request:

```json
{
  "brand": "Maruti", "model": "Swift", "vehicle_age": 5, "km_driven": 60000,
  "seller_type": "Individual", "fuel_type": "Petrol", "transmission_type": "Manual",
  "mileage": 22.0, "engine": 1248, "max_power": 75.0, "seats": 5
}
```

**Do not hard-code the lists.** `models/best_model.joblib` (created by the notebook) is a dict with everything the form needs:

| Key | Use |
| --- | --- |
| `features` | Field names in the order the model expects |
| `options["models_by_brand"]` | Models for each brand, to fill the model dropdown |
| `options["seller_type" / "fuel_type" / "transmission_type"]` | Dropdown values |
| `numeric_limits` | (min, max) of each number; warn the user outside this range, as predictions are less reliable |
| `defaults_by_model` | Typical `mileage`, `engine`, `max_power`, `seats` per model; pre-fill these when a model is chosen (most users do not know them) but keep them editable |
| `model` | The trained pipeline; `model.predict(DataFrame)` returns the price directly |
| `range_log_low`, `range_log_high` | 90% price range: `price * exp(range_log_low)` to `price * exp(range_log_high)` (about -23% to +29%) |

Output to show the user: the predicted price, the 90% price range, and the main factors (from SHAP, see section 8 of the notebook).

### Backend: use `src/predict.py`

The backend does not need to call the model or SHAP directly. Run from the project root with the `.venv` active:

```python
from src.predict import load_bundle, defaults_for, predict

bundle = load_bundle()                 # once, at start-up (SHAP explainer is prepared here)
defaults_for(bundle, "Swift")          # pre-fill values for the form, or None
result = predict(bundle, car, top=5)   # car = dict with the 11 inputs above
```

`predict` returns:

```json
{
  "price": 471361,
  "range": [363492, 608692],
  "factors": [
    {"feature": "model", "value": "Swift", "effect_pct": -12.8},
    {"feature": "vehicle_age", "value": 5, "effect_pct": 10.9}
  ],
  "warnings": []
}
```

- `effect_pct`: how much that input moves the price compared with an average car in the data (predicted price about 585,000). `-12.8` means about 12.8% lower. Factors are sorted by size; `top=5` keeps the 5 largest.
- `warnings`: show these to the user (value outside the training range, or brand/model not seen in training).
- Invalid input (missing field, unknown fuel type, text instead of a number) raises `ValueError` with a readable message. Return it as HTTP 400.

Try it: `python -m src.predict`

## Setup

Requires Python 3.11.

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

The notebook downloads [CarDekho Used Car Data](https://www.kaggle.com/datasets/manishkr1754/cardekho-used-car-data) with `kagglehub` and copies the CSV into `data/raw/`. Keep only one CSV in that folder.

Open the notebook in VS Code and select the `.venv` kernel, or run:

```powershell
jupyter notebook notebooks/used_car_price_prediction.ipynb
```

## Timeline

| Week | Work |
| --- | --- |
| 1 | Literature review, dataset collection, data understanding, preprocessing |
| 2 | Exploratory data analysis, feature engineering |
| 3 | Model training, comparison, hyperparameter tuning |
| 4 | Evaluation, explainability, web application |
| 5 | Integration, testing, documentation, final presentation |

## Limitations

The dataset covers the Indian used car market, so prices may not match Cambodia. Vehicle condition, accident history and maintenance records are not necessarily included. Treat results as estimates, not guaranteed market values.
