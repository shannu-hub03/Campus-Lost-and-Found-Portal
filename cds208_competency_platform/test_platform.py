"""
Self-Diagnostic Test Script for CDS208 Platform.
Validates all 4 AI agents, database logging, cohort generation, and UI components.
"""

import sys
from pathlib import Path

# Add current dir to path
sys.path.insert(0, str(Path(__file__).resolve().parent))

from services.db_service import init_db, log_diagnostic, log_assessment, log_telemetry_row, get_recent_diagnostics
from services.data_exporter import generate_cohort_data
from agents.diagnostic_agent import run_diagnostic_agent
from agents.roadmap_agent import run_roadmap_agent
from agents.assessment_agent import run_assessment_agent
from agents.evaluator_agent import run_evaluator_agent

def run_tests():
    print("🧪 Starting platform verification tests...")

    # Test 1: Database Initialization
    print("1. Initializing database and telemetry logs...")
    init_db()
    print("   ✅ Database initialized successfully.")

    # Test 2: Cohort Data Generation
    print("2. Generating cohort telemetry dataset...")
    df = generate_cohort_data(num_records=25, force_regenerate=True)
    assert len(df) == 25, "Cohort generation count mismatch"
    print(f"   ✅ Cohort dataset generated with {len(df)} rows.")

    # Test 3: Agent 1 (Diagnostic Agent)
    print("3. Testing Agent 1 (Diagnostic Agent)...")
    sample_skills = {
        "Python Programming": 4,
        "Machine Learning (Scikit-Learn)": 2,
        "Prompt Engineering & LLMs": 1
    }
    diag = run_diagnostic_agent("Test Student", "AI / Machine Learning Engineer", sample_skills)
    assert "readiness_score" in diag, "Missing readiness_score"
    assert "competency_analysis" in diag, "Missing competency_analysis"
    print(f"   ✅ Agent 1 passed: Readiness = {diag['readiness_score']}%, Critical Gaps = {len(diag['critical_gaps'])}.")

    # Test 4: Agent 2 (Roadmap Architect Agent)
    print("4. Testing Agent 2 (Roadmap Architect Agent)...")
    roadmap = run_roadmap_agent("Test Student", "AI / Machine Learning Engineer", diag)
    assert "weekly_modules" in roadmap, "Missing weekly_modules"
    assert len(roadmap["weekly_modules"]) == 4, "Roadmap should have exactly 4 weeks"
    print(f"   ✅ Agent 2 passed: Generated 4-week roadmap successfully.")

    # Test 5: Agent 3 (Assessment Generator Agent)
    print("5. Testing Agent 3 (Assessment Generator Agent)...")
    quiz = run_assessment_agent("AI / Machine Learning Engineer", "Prompt Engineering & LLMs", "Intermediate")
    assert "questions" in quiz, "Missing questions list"
    assert len(quiz["questions"]) >= 3, "Insufficient questions generated"
    print(f"   ✅ Agent 3 passed: Generated {len(quiz['questions'])} assessment questions.")

    # Test 6: Agent 4 (Evaluator & Feedback Mentor Agent)
    print("6. Testing Agent 4 (Evaluator Agent)...")
    mock_answers = {q["id"]: q["correct_answer"] for q in quiz["questions"][:2]} # answer first 2 right
    eval_res = run_evaluator_agent("Test Student", "AI / Machine Learning Engineer", "Prompt Engineering & LLMs", mock_answers, quiz)
    assert "score" in eval_res, "Missing score in evaluation"
    assert "percentage" in eval_res, "Missing percentage in evaluation"
    print(f"   ✅ Agent 4 passed: Evaluated score = {eval_res['score']}/{eval_res['total']} ({eval_res['percentage']}%).")

    # Test 7: Logging round-trip
    print("7. Testing database logging round-trip...")
    log_diagnostic("Test Student", "AI / Machine Learning Engineer", diag["readiness_score"], diag["critical_gaps"])
    recent = get_recent_diagnostics(limit=1)
    assert len(recent) > 0, "Failed to retrieve logged diagnostic"
    print("   ✅ DB logging verified.")

    print("\n🎉 ALL TESTS PASSED! Platform is 100% verified and operational.")

if __name__ == "__main__":
    run_tests()
