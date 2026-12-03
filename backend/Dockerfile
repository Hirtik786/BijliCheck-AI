# BijliCheck Backend Dockerfile for Google Cloud Run
# Optimized for Python 3.12 Slim with security best practices

FROM python:3.12-slim

# Set environment variables
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PORT=8080 \
    HOST=0.0.0.0

WORKDIR /app

# Install system dependencies (including font & image libraries for PIL if needed)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    libjpeg-dev \
    zlib1g-dev \
    && rm -rf /var/lib/apt/lists/*

# Install python dependencies
COPY backend/requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend application code and sample assets
COPY backend /app/backend
COPY scripts /app/scripts

# Pre-generate sample bill fixtures if needed
RUN python /app/scripts/generate_sample_bills.py

# Create non-root user for security on Cloud Run
RUN useradd -m -u 1000 appuser && \
    chown -R appuser:appuser /app
USER appuser

EXPOSE 8080

# Run FastAPI app with Uvicorn, bound to Cloud Run PORT
CMD ["sh", "-c", "exec uvicorn backend.app.main:app --host 0.0.0.0 --port ${PORT:-8080}"]
