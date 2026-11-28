"""
Database and Telemetry Logging Service.
Stores platform activities, assessment scores, and generates data for Power BI ingestion.
"""

import sqlite3
import json
import csv
from datetime import datetime
from pathlib import Path
import sys
import pandas as pd

# Support running directly or as module
BASE_DIR = Path(__file__).resolve().parent.parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from config import DB_PATH, TELEMETRY_CSV_PATH, COHORT_CSV_PATH

def init_db():
    """Initializes the SQLite database tables."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS diagnostics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_name TEXT NOT NULL,
        target_role TEXT NOT NULL,
        readiness_score REAL NOT NULL,
        missing_skills TEXT NOT NULL,
        strengths TEXT,
        created_at TEXT NOT NULL
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS assessments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_name TEXT NOT NULL,
        target_role TEXT NOT NULL,
        skill_tested TEXT NOT NULL,
        score INTEGER NOT NULL,
        total_questions INTEGER NOT NULL,
        percentage REAL NOT NULL,
        evaluation_notes TEXT,
        created_at TEXT NOT NULL
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS telemetry (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_name TEXT NOT NULL,
        target_role TEXT NOT NULL,
        skill_domain TEXT NOT NULL,
        skill_name TEXT NOT NULL,
        current_level INTEGER NOT NULL,
        target_level INTEGER NOT NULL,
        gap_score INTEGER NOT NULL,
        quiz_score REAL DEFAULT 0.0,
        hours_studied REAL DEFAULT 0.0,
        created_at TEXT NOT NULL
    )
    """)

    conn.commit()
    conn.close()
    ensure_telemetry_csv()

def ensure_telemetry_csv():
    """Ensure telemetry CSV has appropriate headers."""
    if not TELEMETRY_CSV_PATH.exists():
        headers = [
            "LogID", "StudentName", "TargetRole", "SkillDomain", 
            "SkillName", "CurrentLevel", "TargetLevel", "GapScore", 
            "QuizScorePct", "HoursStudied", "Timestamp"
        ]
        with open(TELEMETRY_CSV_PATH, "w", newline="", encoding="utf-8") as f:
            writer = csv.writer(f)
            writer.writerow(headers)

def log_diagnostic(student_name, target_role, readiness_score, missing_skills, strengths=None):
    """Log a completed gap diagnostic."""
    init_db()
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    cursor.execute("""
        INSERT INTO diagnostics (student_name, target_role, readiness_score, missing_skills, strengths, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (
        student_name,
        target_role,
        float(readiness_score),
        json.dumps(missing_skills) if isinstance(missing_skills, (list, dict)) else str(missing_skills),
        json.dumps(strengths) if strengths else "",
        now
    ))
    conn.commit()
    conn.close()

def log_assessment(student_name, target_role, skill_tested, score, total_questions, evaluation_notes=""):
    """Log a quiz / assessment attempt."""
    init_db()
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    pct = round((score / total_questions) * 100.0, 1) if total_questions > 0 else 0.0
    cursor.execute("""
        INSERT INTO assessments (student_name, target_role, skill_tested, score, total_questions, percentage, evaluation_notes, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (student_name, target_role, skill_tested, score, total_questions, pct, evaluation_notes, now))
    conn.commit()
    conn.close()

def log_telemetry_row(student_name, target_role, domain, skill_name, curr_lvl, target_lvl, gap, quiz_pct=0.0, hours=1.5):
    """Log fine-grained telemetry to SQLite and CSV for Power BI consumption."""
    init_db()
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO telemetry (student_name, target_role, skill_domain, skill_name, current_level, target_level, gap_score, quiz_score, hours_studied, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (student_name, target_role, domain, skill_name, curr_lvl, target_lvl, gap, quiz_pct, hours, now))
    row_id = cursor.lastrowid
    conn.commit()
    conn.close()

    # Append to CSV for instant Power BI refresh
    ensure_telemetry_csv()
    with open(TELEMETRY_CSV_PATH, "a", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow([
            row_id, student_name, target_role, domain,
            skill_name, curr_lvl, target_lvl, gap,
            quiz_pct, hours, now
        ])

def get_recent_diagnostics(limit=5):
    """Retrieve recent diagnostics."""
    init_db()
    conn = sqlite3.connect(DB_PATH)
    df = pd.read_sql_query(f"SELECT * FROM diagnostics ORDER BY id DESC LIMIT {limit}", conn)
    conn.close()
    return df

def get_recent_assessments(limit=10):
    """Retrieve recent assessment results."""
    init_db()
    conn = sqlite3.connect(DB_PATH)
    df = pd.read_sql_query(f"SELECT * FROM assessments ORDER BY id DESC LIMIT {limit}", conn)
    conn.close()
    return df

def get_telemetry_df():
    """Retrieve all telemetry logs as DataFrame."""
    init_db()
    conn = sqlite3.connect(DB_PATH)
    df = pd.read_sql_query("SELECT * FROM telemetry ORDER BY id DESC", conn)
    conn.close()
    return df
