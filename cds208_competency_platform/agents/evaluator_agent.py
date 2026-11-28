"""
Agent 4: Evaluation & Feedback Mentor Agent.
Analyzes student quiz submissions, provides step-by-step diagnostic feedback,
and calculates post-assessment competency improvement.
"""

import json
import re
from config import get_api_key, is_api_key_configured, DEFAULT_MODEL

try:
    from google import genai
    from google.genai import types
except ImportError:
    genai = None

def clean_json_response(text):
    """Strip markdown code fences and clean JSON string."""
    cleaned = re.sub(r"^```(?:json)?\s*", "", text.strip(), flags=re.MULTILINE)
    cleaned = re.sub(r"```$", "", cleaned.strip(), flags=re.MULTILINE)
    return cleaned.strip()

def run_evaluator_agent(student_name, target_role, skill_tested, user_answers, questions_payload, session_api_key=None):
    """
    Executes Agent 4 to evaluate quiz performance and provide mentoring feedback.
    """
    questions = questions_payload.get("questions", [])
    total_q = len(questions)
    correct_count = 0
    breakdown = []

    for q in questions:
        qid = q["id"]
        correct_key = q["correct_answer"].strip().upper()
        user_choice = user_answers.get(qid, "").strip().upper()
        is_correct = (user_choice == correct_key)
        if is_correct:
            correct_count += 1

        breakdown.append({
            "id": qid,
            "question": q["question"],
            "user_choice": user_choice or "Unanswered",
            "correct_key": correct_key,
            "is_correct": is_correct,
            "explanation": q.get("explanation", "")
        })

    pct = round((correct_count / total_q) * 100.0, 1) if total_q > 0 else 0.0

    # If Gemini is configured, generate qualitative mentoring feedback
    if is_api_key_configured(session_api_key) and genai is not None:
        try:
            api_key = get_api_key(session_api_key)
            client = genai.Client(api_key=api_key)

            prompt = f"""
You are the **Evaluation & Feedback Mentor Agent** for CDS208.
A student named **{student_name}** targeting **{target_role}** has completed a diagnostic quiz on **{skill_tested}**.

Performance:
- Score: {correct_count} / {total_q} ({pct}%)
- Question Details:
{json.dumps(breakdown, indent=2)}

Provide:
1. Constructive, encouraging feedback highlighting strengths and missteps.
2. Conceptual clarifications for incorrect answers.
3. Updated proficiency level recommendation (from 1 to 5).
4. Direct next step for their personalized roadmap.

Return STRICTLY a JSON object matching this schema:
{{
  "score": {correct_count},
  "total": {total_q},
  "percentage": {pct},
  "mentor_summary": "<Motivational 2-3 sentence summary>",
  "new_proficiency_level": <integer 1-5>,
  "next_action": "<Concrete step to do next in the platform>"
}}
"""
            response = client.models.generate_content(
                model=DEFAULT_MODEL,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.3,
                    response_mime_type="application/json"
                )
            )
            cleaned = clean_json_response(response.text)
            parsed = json.loads(cleaned)
            parsed["breakdown"] = breakdown
            return parsed
        except Exception as e:
            print(f"[EvaluatorAgent] Gemini call failed ({e}), using heuristic feedback.")

    # Rule-based feedback
    if pct >= 80:
        summary = f"Outstanding work, {student_name}! You demonstrated strong mastery of {skill_tested} ({pct}%). Your competency gap in this domain is successfully reduced."
        new_level = 4 if pct < 100 else 5
        next_action = "Advance to the next module in your personalized roadmap and tackle the intermediate capstone project."
    elif pct >= 50:
        summary = f"Good effort, {student_name}. You achieved {pct}%, showing a foundational grasp of {skill_tested}, but several advanced edge cases need reinforcement."
        new_level = 3
        next_action = "Review the explanations for the incorrect questions below and revisit the Week 1-2 curated resources before attempting a re-test."
    else:
        summary = f"{student_name}, your score of {pct}% indicates that {skill_tested} remains a critical competency gap. Targeted study is recommended."
        new_level = 2
        next_action = "Spend dedicated time studying the documentation resources provided in Week 1 of your roadmap."

    return {
        "score": correct_count,
        "total": total_q,
        "percentage": pct,
        "mentor_summary": summary,
        "new_proficiency_level": new_level,
        "next_action": next_action,
        "breakdown": breakdown
    }
