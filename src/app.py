"""FastAPI web application for the Used Car Price Prediction System.

Run from the project root (with .venv active):

    uvicorn src.app:app --reload

Interactive docs: http://127.0.0.1:8000/docs
"""

from contextlib import asynccontextmanager
from typing import Any

from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, field_validator

from src.predict import defaults_for, load_bundle, predict

# ---------------------------------------------------------------------------
# App lifecycle — load the model once at start-up
# ---------------------------------------------------------------------------

_bundle: dict[str, Any] = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    _bundle.update(load_bundle())
    yield
    _bundle.clear()


app = FastAPI(
    title="Used Car Price Prediction API",
    description=(
        "Predicts the selling price of an Indian used car (USD) from 11 inputs, "
        "with a 90% price range and SHAP-based explanation of the main factors."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # tighten this in production
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Request / response schemas
# ---------------------------------------------------------------------------

class CarInput(BaseModel):
    brand: str
    model: str
    vehicle_age: float
    km_driven: float
    seller_type: str
    fuel_type: str
    transmission_type: str
    mileage: float
    engine: float
    max_power: float
    seats: float

    model_config = {"json_schema_extra": {
        "example": {
            "brand": "Maruti", "model": "Swift", "vehicle_age": 5,
            "km_driven": 60000, "seller_type": "Individual",
            "fuel_type": "Petrol", "transmission_type": "Manual",
            "mileage": 22.0, "engine": 1248, "max_power": 75.0, "seats": 5,
        }
    }}


class Factor(BaseModel):
    feature: str
    value: Any
    effect_pct: float


class PredictionResponse(BaseModel):
    price: int
    range: list[int]
    factors: list[Factor]
    warnings: list[str]


class OptionsResponse(BaseModel):
    brands: list[str]
    models_by_brand: dict[str, list[str]]
    seller_type: list[str]
    fuel_type: list[str]
    transmission_type: list[str]
    numeric_limits: dict[str, list[float]]


class DefaultsResponse(BaseModel):
    mileage: float | None = None
    engine: float | None = None
    max_power: float | None = None
    seats: float | None = None


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@app.get("/health", summary="Health check")
def health():
    """Returns the model name and test metrics so you can confirm the service is up."""
    return {
        "status": "ok",
        "model": _bundle.get("model_name"),
        "test_metrics": _bundle.get("test_metrics"),
    }


@app.get("/options", response_model=OptionsResponse, summary="Dropdown options and numeric limits")
def options():
    """
    Everything the frontend needs to build the form:

    - `brands` — sorted list of all 31 brands
    - `models_by_brand` — car models grouped by brand (119 total)
    - `seller_type`, `fuel_type`, `transmission_type` — dropdown values
    - `numeric_limits` — training-set (min, max) per numeric field; warn the user if outside
    """
    opts = _bundle["options"]
    return {
        "brands": sorted(opts["models_by_brand"].keys()),
        "models_by_brand": opts["models_by_brand"],
        "seller_type": opts["seller_type"],
        "fuel_type": opts["fuel_type"],
        "transmission_type": opts["transmission_type"],
        "numeric_limits": {k: list(v) for k, v in _bundle["numeric_limits"].items()},
    }


@app.get(
    "/defaults/{model_name}",
    response_model=DefaultsResponse,
    summary="Pre-fill mileage / engine / max_power / seats for a model",
)
def get_defaults(model_name: str):
    """
    Returns typical specs (median mileage, engine, max_power and mode seats) for the
    given car model so the frontend can pre-fill the form.  Returns nulls if the model
    was not in the training data.
    """
    d = defaults_for(_bundle, model_name)
    if d is None:
        return DefaultsResponse()
    return DefaultsResponse(**d)


@app.post("/predict", response_model=PredictionResponse, summary="Predict the selling price")
def predict_price(car: CarInput):
    """
    Predict the selling price of a used car.

    - **price** — point estimate in INR (displayed as USD at ₹83/$ on the frontend)
    - **range** — 90% prediction interval [low, high]
    - **factors** — top SHAP drivers, sorted by absolute impact; `effect_pct` is relative
      to an average car (~585,000 INR / ~$7,000 USD); negative means cheaper, positive means more expensive
    - **warnings** — show these to the user (unseen brand/model, value outside training range)

    Returns HTTP 400 for invalid input (missing field, bad category, non-numeric value).
    """
    try:
        result = predict(_bundle, car.model_dump())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return result


# ---------------------------------------------------------------------------
# Serve built React frontend (Option A: single-origin)
# Must be mounted last so API routes take precedence.
# ---------------------------------------------------------------------------

_DIST = Path(__file__).parent.parent / "frontend" / "dist"
if _DIST.is_dir():
    app.mount("/", StaticFiles(directory=_DIST, html=True), name="static")
