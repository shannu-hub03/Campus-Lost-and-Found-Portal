"""
Data Exporter and Cohort Telemetry Generator.
Generates comprehensive synthetic cohort dataset for Power BI reporting and class demonstration.
"""

import random
from datetime import datetime, timedelta
import pandas as pd
from pathlib import Path
import json
import sys

# Support running directly or as module
BASE_DIR = Path(__file__).resolve().parent.parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from config import COHORT_CSV_PATH, TAXONOMY_PATH

STUDENT_NAMES = [
    "Aarav Sharma", "Diya Patel", "Rohan Verma", "Priya Nair", "Vikram Reddy",
    "Ananya Iyer", "Arjun Rao", "Kavya Menon", "Siddharth Das", "Sneha Kulkarni",
    "Aditya Joshi", "Rhea Sengupta", "Manish Pandey", "Pooja Hegde", "Karthik Pillai",
    "Meera Nambiar", "Varun Bhat", "Tanvi Deshmukh", "Nikhil Chopra", "Ishaan Roy"
]

def generate_cohort_data(num_records=120, force_regenerate=False):
    """Generates synthetic cohort analytics data for Power BI analysis."""
    if COHORT_CSV_PATH.exists() and not force_regenerate:
        return pd.read_csv(COHORT_CSV_PATH)

    with open(TAXONOMY_PATH, "r", encoding="utf-8") as f:
        taxonomy = json.load(f)

    roles = list(taxonomy["roles"].keys())
    records = []
    base_date = datetime.now() - timedelta(days=30)

    for i in range(1, num_records + 1):
        student = random.choice(STUDENT_NAMES)
        role = random.choice(roles)
        role_info = taxonomy["roles"][role]
        skill_name, target_lvl = random.choice(list(role_info["required_skills"].items()))
        domain = random.choice(role_info["domains"])

        # Current level is typically 1 to target_lvl
        current_lvl = random.randint(1, target_lvl)
        gap = max(0, target_lvl - current_lvl)
        
        # Quiz performance correlated with level
        base_quiz = (current_lvl / target_lvl) * 80 + random.uniform(-10, 20)
        quiz_pct = round(max(35.0, min(100.0, base_quiz)), 1)
        
        hours_studied = round(random.uniform(2.5, 28.0), 1)
        rand_days = random.randint(0, 30)
        rand_hours = random.randint(1, 23)
        timestamp = (base_date + timedelta(days=rand_days, hours=rand_hours)).strftime("%Y-%m-%d %H:%M:%S")

        # Status category
        if gap == 0:
            status = "Mastered"
        elif gap == 1:
            status = "In Progress"
        else:
            status = "Critical Gap"

        records.append({
            "LogID": i,
            "StudentID": f"SU-CDS-{100 + (hash(student) % 899)}",
            "StudentName": student,
            "TargetRole": role,
            "SkillDomain": domain,
            "SkillName": skill_name,
            "CurrentProficiency": current_lvl,
            "TargetProficiency": target_lvl,
            "CompetencyGap": gap,
            "QuizScorePct": quiz_pct,
            "HoursInvested": hours_studied,
            "Status": status,
            "AssessmentDate": timestamp
        })

    df = pd.DataFrame(records)
    df.to_csv(COHORT_CSV_PATH, index=False, encoding="utf-8")
    return df

if __name__ == "__main__":
    df = generate_cohort_data(force_regenerate=True)
    print(f"Generated {len(df)} cohort telemetry rows at {COHORT_CSV_PATH}")
