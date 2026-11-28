"""
Agent 2: Personalized Roadmap Architect & Adaptive Regenerator Agent.
Synthesizes a 4-week tailored learning path and dynamically regenerates/adapts it
as the student completes milestones or needs extra help.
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

def run_roadmap_agent(student_name, target_role, diagnostic_result,
                      completed_milestones=None, progress_notes="", session_api_key=None):
    """
    Synthesizes or regenerates an adaptive 4-week curriculum based on diagnostic and progress.
    """
    critical_gaps = diagnostic_result.get("critical_gaps", [])
    readiness = diagnostic_result.get("readiness_score", 50.0)
    strengths = diagnostic_result.get("strengths", [])
    is_regeneration = bool(completed_milestones or progress_notes)

    if is_api_key_configured(session_api_key) and genai is not None:
        try:
            api_key = get_api_key(session_api_key)
            client = genai.Client(api_key=api_key)

            mode_label = "REGENERATION & RE-CALIBRATION" if is_regeneration else "INITIAL SYNTHESIS"

            prompt = f"""
You are the **Personalized Roadmap Architect Agent** for an advanced learning platform (CDS208).
Perform a **{mode_label}** of a 4-Week Accelerated Learning Path for student **{student_name}** targeting **{target_role}**.

Context:
- Current Readiness: {readiness}%
- Critical Competency Gaps: {', '.join(critical_gaps) if critical_gaps else 'Advanced engineering'}
- Strengths: {', '.join(strengths)}
- Completed Milestones So Far: {json.dumps(completed_milestones or [])}
- Student Progress Notes / Feedback: "{progress_notes or 'Beginning study cycle'}"

Instructions:
1. Divide into 4 sequential weeks.
2. If milestones were already marked complete in previous weeks, adjust upcoming weeks to accelerate or dive deeper into complex remaining gaps.
3. If the student struggled or reported a persistent weakness, dedicate extra practice hours in the immediate next week.
4. Provide concrete, modern resources (official docs, GitHub repos, interactive sandboxes).

Return STRICTLY a JSON object matching this schema:
{{
  "overview": "<2-sentence description of the calibrated plan>",
  "weekly_modules": [
    {{
      "week": 1,
      "title": "<Week Title>",
      "goal": "<Primary Learning Objective>",
      "estimated_hours": 10,
      "status": "Completed" | "In Progress" | "Upcoming",
      "key_topics": ["<Topic 1>", "<Topic 2>", "<Topic 3>"],
      "practical_project": "<Concrete mini-project to build>",
      "milestone_deliverable": "<What artifact the student produces>",
      "resources": [
        {{"type": "Documentation", "title": "<Name>", "url_label": "Official Docs"}},
        {{"type": "Hands-on Tutorial", "title": "<Name>", "url_label": "Interactive Guide"}}
      ]
    }}
  ]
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
            return json.loads(cleaned)
        except Exception as e:
            print(f"[RoadmapAgent] Gemini call failed ({e}), using heuristic generator.")

    return _simulate_roadmap(student_name, target_role, critical_gaps, readiness, completed_milestones, is_regeneration)

def _simulate_roadmap(student_name, target_role, critical_gaps, readiness, completed_milestones, is_regeneration):
    """High-quality heuristic roadmap generator with regeneration support."""
    gap1 = critical_gaps[0] if len(critical_gaps) > 0 else "Core Architecture"
    gap2 = critical_gaps[1] if len(critical_gaps) > 1 else "Modern Tools & Frameworks"
    gap3 = critical_gaps[2] if len(critical_gaps) > 2 else "Deployment & Optimization"

    completed_set = set(completed_milestones or [])

    modules = [
        {
            "week": 1,
            "title": f"Week 1: Foundational Sprint & Deep Dive into {gap1}",
            "goal": f"Master core syntax, foundational theory, and hands-on paradigms of {gap1}.",
            "estimated_hours": 8,
            "status": "Completed" if 1 in completed_set else "In Progress",
            "key_topics": [
                f"Core syntax and operational principles of {gap1}",
                "Environment configuration and modern tooling setup",
                "Debugging techniques and common anti-patterns"
            ],
            "practical_project": f"Build a validated diagnostic prototype exercising {gap1}.",
            "milestone_deliverable": "Working GitHub repository with unit tests and documentation.",
            "resources": [
                {"type": "Documentation", "title": f"Official {gap1} Reference Manual", "url_label": "Developer Portal"},
                {"type": "Hands-on Tutorial", "title": "Interactive CodeSandbox & Primer", "url_label": "Interactive Guide"}
            ]
        },
        {
            "week": 2,
            "title": f"Week 2: Intermediate Workflows & {gap2}",
            "goal": f"Connect foundational knowledge with professional pipeline tooling in {gap2}.",
            "estimated_hours": 10,
            "status": "Completed" if 2 in completed_set else ("In Progress" if 1 in completed_set else "Upcoming"),
            "key_topics": [
                f"Advanced workflows and state management in {gap2}",
                "Data ingestion, validation, and schema enforcement",
                "Modular architecture and code refactoring"
            ],
            "practical_project": f"Develop an integrated micro-service linking {gap1} with {gap2}.",
            "milestone_deliverable": "Modular API service with Postman/Swagger documentation.",
            "resources": [
                {"type": "Documentation", "title": f"{gap2} Architectural Patterns Guide", "url_label": "Best Practices Guide"},
                {"type": "Video Workshop", "title": "Zero to Production Pipeline Walkthrough", "url_label": "Lecture Series"}
            ]
        },
        {
            "week": 3,
            "title": f"Week 3: Advanced Optimization & {gap3}",
            "goal": f"Scale system performance, handle edge cases, and integrate telemetry in {gap3}.",
            "estimated_hours": 12,
            "status": "Completed" if 3 in completed_set else ("In Progress" if 2 in completed_set else "Upcoming"),
            "key_topics": [
                f"Performance tuning and latency reduction in {gap3}",
                "Automated testing, telemetry logging, and monitoring",
                "CI/CD pipeline automation with GitHub Actions"
            ],
            "practical_project": "Implement automated testing and telemetry pipeline with structured CSV/SQL export.",
            "milestone_deliverable": "Production-grade CI/CD pipeline with passing test coverage.",
            "resources": [
                {"type": "Documentation", "title": "System Scalability & Production Readiness", "url_label": "Engineering Blog"},
                {"type": "Interactive Lab", "title": "Hands-on Benchmarking Workshop", "url_label": "Cloud Sandbox"}
            ]
        },
        {
            "week": 4,
            "title": "Week 4: Capstone Integration & Industry Assessment",
            "goal": "Unify all competencies into an end-to-end portfolio-grade application with Power BI telemetry.",
            "estimated_hours": 14,
            "status": "Completed" if 4 in completed_set else "Upcoming",
            "key_topics": [
                "End-to-end system integration and user experience polish",
                "Power BI dashboard connection and executive reporting",
                "Technical presentation and portfolio artifact deployment"
            ],
            "practical_project": f"Full-stack {target_role} Capstone System deployed with live telemetry.",
            "milestone_deliverable": "Live hosted prototype, GitHub repository, and Power BI report file.",
            "resources": [
                {"type": "Documentation", "title": "Capstone Evaluation Rubric & Best Practices", "url_label": "Sai University CDS208 Rubric"},
                {"type": "Tutorial", "title": "Executive Presentation & Technical Storytelling", "url_label": "Presentation Guide"}
            ]
        }
    ]

    prefix = "🔄 Dynamically Re-Calibrated: " if is_regeneration else "Tailored Accelerated Plan: "
    overview = (
        f"{prefix}Adaptive 4-week roadmap for {student_name} targeting {target_role}. "
        f"Prioritizes closing critical gaps in {gap1} and {gap2} while elevating overall readiness above 90%."
    )

    return {
        "overview": overview,
        "weekly_modules": modules
    }
