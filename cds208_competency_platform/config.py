"""
Configuration module for the CDS208 Competency Gap & Personalized Learning Platform.
Handles API key management, Gemini model selection, and paths.
"""

import os
from pathlib import Path
from dotenv import load_dotenv

# Base paths
BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
POWERBI_DIR = BASE_DIR / "powerbi"
DB_PATH = DATA_DIR / "platform.db"
TELEMETRY_CSV_PATH = DATA_DIR / "learner_telemetry.csv"
COHORT_CSV_PATH = DATA_DIR / "cohort_metrics.csv"
TAXONOMY_PATH = DATA_DIR / "skill_taxonomy.json"

# Load .env file
load_dotenv(BASE_DIR / ".env")

# Ensure required directories exist
DATA_DIR.mkdir(parents=True, exist_ok=True)
POWERBI_DIR.mkdir(parents=True, exist_ok=True)

# Gemini API Configuration
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip() or os.getenv("GOOGLE_API_KEY", "").strip()
DEFAULT_MODEL = "gemini-2.5-flash"

def get_api_key(session_key=None):
    """Retrieve API key from session state or environment."""
    if session_key and session_key.strip():
        return session_key.strip()
    return GEMINI_API_KEY

def is_api_key_configured(session_key=None):
    """Check if an active API key is available."""
    key = get_api_key(session_key)
    return bool(key and len(key) > 10)
