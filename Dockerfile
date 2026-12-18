# ── Stage 1: build React frontend ────────────────────────────────────────────
FROM node:22-slim AS frontend-build

WORKDIR /build/frontend
COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build          # output goes to /build/frontend/dist


# ── Stage 2: Python + uvicorn  ────────────────────────────────────────────────
FROM python:3.11-slim

WORKDIR /app

# Install Python deps first (cached unless requirements.txt changes)
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# App source and trained model bundle
COPY src/ ./src/
COPY models/ ./models/

# Drop the built frontend in next to src so app.py can find frontend/dist
COPY --from=frontend-build /build/frontend/dist ./frontend/dist

# Hugging Face Spaces expects port 7860; Render/Railway inject $PORT.
ENV PORT=7860
EXPOSE 7860

# Uvicorn serves both the API routes and the static React build.
CMD uvicorn src.app:app --host 0.0.0.0 --port ${PORT}
