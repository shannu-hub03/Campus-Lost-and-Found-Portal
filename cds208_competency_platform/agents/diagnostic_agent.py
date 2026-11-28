"""
Agent 1: Diagnostic & Competency Gap Agent.
Synthesizes objective diagnostic quiz performance with self-declared
strengths and weaknesses to compute accurate competency gaps.
"""

import json
import re
from config import get_api_key, is_api_key_configured, DEFAULT_MODEL, TAXONOMY_PATH

try:
    from google import genai
    from google.genai import types
except ImportError:
    genai = None

def load_role_benchmark(target_role):
    """Load standard benchmark for target role from taxonomy."""
    with open(TAXONOMY_PATH, "r", encoding="utf-8") as f:
        taxonomy = json.load(f)
    return taxonomy["roles"].get(target_role, list(taxonomy["roles"].values())[0])

def clean_json_response(text):
    """Strip markdown code fences and clean JSON string."""
    cleaned = re.sub(r"^```(?:json)?\s*", "", text.strip(), flags=re.MULTILINE)
    cleaned = re.sub(r"```$", "", cleaned.strip(), flags=re.MULTILINE)
    return cleaned.strip()

def run_diagnostic_agent(student_name, target_role, user_skills=None,
                         quiz_score=None, quiz_total=None,
                         self_strengths="", self_weaknesses="",
                         session_api_key=None, resume_text=""):
    """
    Executes Agent 1 to benchmark student competency.
    Integrates diagnostic quiz score + self-declared strengths/weaknesses + slider self-ratings.
    """
    benchmark = load_role_benchmark(target_role)
    required_skills = benchmark["required_skills"]
    crucial_topics = benchmark.get("crucial_topics", list(required_skills.keys()))

    if is_api_key_configured(session_api_key) and genai is not None:
        try:
            api_key = get_api_key(session_api_key)
            client = genai.Client(api_key=api_key)
            
            prompt = f"""
You are the **Diagnostic & Competency Gap Specialist Agent** for an advanced learning platform (CDS208).
Perform a multi-dimensional competency gap analysis for student **{student_name}** targeting **{target_role}**.

Role Standard Benchmark (Skill Name : Target Proficiency 1-5):
{json.dumps(required_skills, indent=2)}

Crucial In-Demand Topics for this Role in 2026:
{json.dumps(crucial_topics, indent=2)}

Student Inputs:
- Baseline Diagnostic Quiz Result: {f"{quiz_score}/{quiz_total} ({round((quiz_score/quiz_total)*100, 1)}%)" if quiz_score is not None else "Not taken yet"}
- Self-Declared Strengths: "{self_strengths or 'None specified'}"
- Self-Declared Weaknesses: "{self_weaknesses or 'None specified'}"
- Initial Skill Self-Assessments (1-5):
{json.dumps(user_skills or {}, indent=2)}
- Background Notes: "{resume_text or 'Undergraduate CS student'}"

Evaluation Rules:
1. Synthesize objective quiz data with self-declared strengths and weaknesses.
2. If the student explicitly declared a skill as a weakness, prioritize it as a Critical Gap (Gap >= 2).
3. If the student demonstrated mastery via quiz or self-declared strengths, mark it as Mastered or Low Gap.
4. Calculate individual skill gaps: Gap = max(0, Target Level - Current Level).
5. Calculate overall Readiness Percentage (0-100%).

Return STRICTLY a JSON object matching this schema:
{{
  "readiness_score": <float between 0 and 100>,
  "summary": "<2-3 sentence executive diagnosis>",
  "competency_analysis": [
    {{
      "skill": "<Skill Name>",
      "domain": "<Domain Category>",
      "current_level": <integer 1-5>,
      "target_level": <integer 1-5>,
      "gap": <integer>,
      "status": "Mastered" | "Moderate Gap" | "Critical Gap"
    }}
  ],
  "critical_gaps": ["<Skill 1>", "<Skill 2>"],
  "strengths": ["<Skill 1>", "<Skill 2>"],
  "recommendations": ["<Action 1>", "<Action 2>", "<Action 3>"]
}}
"""
            response = client.models.generate_content(
                model=DEFAULT_MODEL,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.2,
                    response_mime_type="application/json"
                )
            )
            cleaned = clean_json_response(response.text)
            return json.loads(cleaned)
        except Exception as e:
            print(f"[DiagnosticAgent] Gemini call failed ({e}), using heuristic engine.")

    # High-fidelity offline rule-based diagnosis
    return _simulate_diagnostic(
        student_name, target_role, user_skills, required_skills,
        benchmark.get("domains", ["Technical Core"]),
        quiz_score, quiz_total, self_strengths, self_weaknesses
    )

def _simulate_diagnostic(student_name, target_role, user_skills, required_skills, domains,
                         quiz_score, quiz_total, self_strengths, self_weaknesses):
    """Accurate offline calculation blending quiz results and declared strengths/weaknesses."""
    competency_analysis = []
    total_target = 0
    total_current = 0
    critical_gaps = []
    strengths = []

    quiz_ratio = (quiz_score / quiz_total) if (quiz_score is not None and quiz_total and quiz_total > 0) else 0.5
    weaknesses_lower = (self_weaknesses or "").lower()
    strengths_lower = (self_strengths or "").lower()

    for idx, (skill, target_lvl) in enumerate(required_skills.items()):
        skill_low = skill.lower()
        
        # Base level from user skills slider or default
        base_lvl = (user_skills or {}).get(skill, 2)
        
        # Adjust based on self-declared weaknesses/strengths
        if any(w.strip() in skill_low for w in weaknesses_lower.split(",") if w.strip()):
            curr_lvl = 1 # Force low level if declared as weakness
        elif any(s.strip() in skill_low for s in strengths_lower.split(",") if s.strip()):
            curr_lvl = min(5, target_lvl) # Force high level if declared as strength
        else:
            # Scale with quiz ratio
            curr_lvl = max(1, min(target_lvl, round(base_lvl * (0.6 + 0.4 * quiz_ratio))))

        gap = max(0, target_lvl - curr_lvl)
        total_target += target_lvl
        total_current += curr_lvl

        domain = domains[idx % len(domains)]
        if gap == 0:
            status = "Mastered"
            strengths.append(skill)
        elif gap == 1:
            status = "Moderate Gap"
        else:
            status = "Critical Gap"
            critical_gaps.append(skill)

        competency_analysis.append({
            "skill": skill,
            "domain": domain,
            "current_level": curr_lvl,
            "target_level": target_lvl,
            "gap": gap,
            "status": status
        })

    readiness_pct = round((total_current / total_target) * 100.0, 1) if total_target > 0 else 50.0

    summary = (
        f"{student_name} demonstrates an initial readiness of {readiness_pct}% for {target_role}. "
        f"Based on your diagnostic assessment and declared competencies, strengths were noted in {', '.join(strengths[:2]) if strengths else 'baseline concepts'}, "
        f"while urgent mastery intervention is required for {', '.join(critical_gaps[:2]) if critical_gaps else 'advanced architecture'}."
    )

    recommendations = [
        f"Prioritize closing the top critical gap ({critical_gaps[0] if critical_gaps else 'System Design'}) in Week 1 of your roadmap.",
        "Use the interactive AI Learning Mentor to ask questions and solve doubts on every weekly module.",
        "Complete the weekly capstone milestone and click 'Regenerate Roadmap' to recalculate your progress."
    ]

    return {
        "readiness_score": readiness_pct,
        "summary": summary,
        "competency_analysis": competency_analysis,
        "critical_gaps": critical_gaps,
        "strengths": strengths,
        "recommendations": recommendations
    }
