"""
Agent 5: Interactive AI Learning Mentor & Career Coach.
Provides natural, pedagogically sound, and context-aware answers to student doubts,
code requests, roadmap questions, and technical interview preparation.
"""

import json
import re
from config import get_api_key, is_api_key_configured, DEFAULT_MODEL

try:
    from google import genai
    from google.genai import types
except ImportError:
    genai = None

def get_mentor_response(user_query, student_name, target_role, current_week=1, critical_gaps=None, chat_history=None, session_api_key=None):
    """
    Generates a personalized, context-aware mentoring response.
    Connects to Gemini API when available, and falls back to a comprehensive
    semantic conversational reasoning engine when offline.
    """
    critical_gaps = critical_gaps or ["Modern Architecture"]
    
    # 1. Try Gemini API first if configured
    if is_api_key_configured(session_api_key) and genai is not None:
        try:
            api_key = get_api_key(session_api_key)
            client = genai.Client(api_key=api_key)

            system_instruction = f"""
You are the **SkillForge AI Learning Mentor & Career Coach** for Sai University students.
You are having a continuous 1-on-1 tutoring session with **{student_name}**, who is preparing for the career of **{target_role}**.
Current learning state:
- Roadmap Progress: Week {current_week} of 4
- Identified Critical Competency Gaps: {', '.join(critical_gaps)}

Your Objectives:
1. Answer the student's question directly, accurately, and with deep technical depth.
2. Provide practical, runnable code snippets (Python/SQL/JS) when applicable.
3. If they ask about concepts, explain clearly with real-world analogies first, then give the technical details.
4. Keep the tone encouraging, professional, and directly tied to becoming an industry-ready {target_role}.
5. Use markdown formatting with clear headings, bullet points, and bold terms.
"""
            # Build conversation turns
            contents = []
            if chat_history:
                for msg in chat_history[-8:]: # keep last 8 messages
                    role = "user" if msg["role"] == "user" else "model"
                    contents.append(f"{role.upper()}: {msg['content']}")
            
            contents.append(f"USER: {user_query}")
            full_prompt = system_instruction + "\n\nConversation History:\n" + "\n".join(contents) + "\n\nMENTOR RESPONSE:"

            response = client.models.generate_content(
                model=DEFAULT_MODEL,
                contents=full_prompt
            )
            if response and response.text:
                return response.text.strip()
        except Exception as e:
            print(f"[MentorAgent] Gemini call notice ({e}), routing to intelligent local mentor engine.")

    # 2. Comprehensive Local Semantic Mentor Engine
    return _smart_local_mentor(user_query, student_name, target_role, current_week, critical_gaps)

def _smart_local_mentor(query, student_name, target_role, current_week, critical_gaps):
    """
    Multi-domain expert reasoning engine answering greetings, concept queries,
    code requests, study advice, and role-specific technical questions.
    """
    q = query.strip().lower()
    gaps_str = ", ".join(critical_gaps[:2]) if critical_gaps else "modern tools"

    # GREETINGS & INTRODUCTIONS
    if re.search(r"\b(hi|hello|hey|namaste|good morning|good afternoon|good evening|who are you)\b", q):
        return (
            f"Hello **{student_name}**! 👋 I am your dedicated **SkillForge AI Learning Mentor**.\n\n"
            f"I am here to coach you through your journey toward becoming a top-tier **{target_role}**.\n\n"
            f"You are currently on **Week {current_week}** of your roadmap, with a focus on closing gaps in **{gaps_str}**.\n\n"
            "**Here are a few ways I can help you right now:**\n"
            "- 💡 *Explain any complex concept* (e.g., 'What is RAG?', 'How do SQL Joins work?', 'Explain Docker containers').\n"
            "- 🛠️ *Provide production code snippets* (Python, JavaScript, SQL, Flutter, or PyTorch).\n"
            "- 🎯 *Give study advice for Week {current_week}* or practice interview questions.\n\n"
            "What would you like to explore today?"
        )

    # RAG & VECTOR DATABASES
    if any(k in q for k in ["rag", "retrieval augmented", "vector database", "vector db", "chroma", "faiss", "embedding"]):
        return (
            f"### 🔍 Understanding RAG & Vector Databases for a {target_role}\n\n"
            "**Retrieval-Augmented Generation (RAG)** solves two massive flaws of standard LLMs: **hallucinations** and **outdated knowledge**.\n\n"
            "#### How the RAG Pipeline Works:\n"
            "1. **Chunking:** Break large PDFs, docs, or databases into smaller segments (e.g., 500 tokens).\n"
            "2. **Embedding:** Convert text chunks into mathematical vectors using an embedding model (e.g., `text-embedding-004`).\n"
            "3. **Vector Indexing:** Store vectors in a specialized Vector Database (like **ChromaDB**, **Pinecone**, or **FAISS**).\n"
            "4. **Semantic Retrieval:** When a user asks a question, compute its embedding vector and find the nearest neighbor chunks using **Cosine Similarity**.\n"
            "5. **Augmented Prompt:** Inject the retrieved chunks into the prompt context: *'Answer using ONLY this provided context: [...]'*.\n\n"
            "```python\n"
            "# Quick conceptual example using Python\n"
            "import numpy as np\n\n"
            "def cosine_similarity(v1, v2):\n"
            "    return np.dot(v1, v2) / (np.linalg.norm(v1) * np.linalg.norm(v2))\n\n"
            "# Closer to 1.0 means higher semantic relevance!\n"
            "```\n\n"
            f"💡 *Week {current_week} Recommendation:* Build a minimal RAG script querying local markdown or PDF notes!"
        )

    # AGENTIC AI, REACT & TOOL CALLING
    if any(k in q for k in ["agent", "agentic", "react", "tool calling", "function calling", "crewai", "langgraph"]):
        return (
            f"### 🤖 Agentic AI & Autonomous Workflows\n\n"
            "In modern AI engineering, an **Agent** is fundamentally different from a simple chat bot:\n"
            "- A **chatbot** only outputs text based on pre-trained weights.\n"
            "- An **Agent** has **Reasoning, Memory, and Tools** (APIs, code interpreters, web search, database connections).\n\n"
            "#### The ReAct (Reasoning + Acting) Cycle:\n"
            "$$\\text{Thought} \\longrightarrow \\text{Action (Tool Call)} \\longrightarrow \\text{Observation} \\longrightarrow \\text{Final Answer}$$\n\n"
            "**Example:** If an agent is asked *'What is the stock price of Apple divided by 4?'*:\n"
            "1. **Thought:** I need current stock data. I will call the `get_stock_price('AAPL')` tool.\n"
            "2. **Action:** `call_tool('get_stock_price', {'symbol': 'AAPL'})`.\n"
            "3. **Observation:** Tool returns `$220.00`.\n"
            "4. **Thought:** Now I divide $220.00 by 4 = $55.00.\n"
            "5. **Final Output:** The answer is $55.00.\n\n"
            f"In your **{target_role}** learning path, mastering Agent tool-calling APIs is one of your highest leverage competencies."
        )

    # PROMPT ENGINEERING & CHAIN-OF-THOUGHT
    if any(k in q for k in ["prompt", "chain of thought", "cot", "few-shot", "zero-shot", "system prompt"]):
        return (
            "### ✍️ Professional Prompt Engineering Paradigms\n\n"
            "High-level prompt engineering is about **constrained instruction architecture**, not just asking nicely:\n\n"
            "1. **Zero-Shot:** Direct instruction without examples (*'Classify this sentiment: [...]'*).\n"
            "2. **Few-Shot:** Providing 2–3 high-quality input-output pairs to prime the model on formatting and edge cases.\n"
            "3. **Chain-of-Thought (CoT):** Asking the model to articulate step-by-step intermediate deduction before drawing the conclusion. (e.g., *'Think step by step before outputting the final JSON'*).\n"
            "4. **Structured Outputs:** Forcing deterministic token emission matching a Pydantic schema using `response_mime_type='application/json'`.\n\n"
            "**Pro Tip:** Always assign a specific persona (*'You are a Principal Cloud Architect...'*), set negative constraints (*'Do not include preamble'*), and request structured output."
        )

    # POWER BI, DAX & DATA MODELING
    if any(k in q for k in ["power bi", "dax", "calculated column", "measure", "star schema", "calculate"]):
        return (
            f"### 📊 Power BI & DAX Mastery for {target_role}\n\n"
            "In Power BI, the two most critical architectural concepts are:\n\n"
            "#### 1. Measures vs Calculated Columns:\n"
            "- **Calculated Columns:** Evaluated row-by-row during dataset refresh and stored permanently in RAM. *Use sparingly!*\n"
            "- **DAX Measures:** Evaluated dynamically on the fly based on visual filters and slicers. *Best practice for 95% of KPIs!*\n\n"
            "#### 2. The Power of `CALCULATE()`:\n"
            "`CALCULATE()` is the only function that transitions row context into filter context:\n"
            "```dax\n"
            "// Example: Calculating Critical Gaps Dynamically\n"
            "CriticalGaps = \n"
            "CALCULATE(\n"
            "    COUNTROWS(cohort_metrics),\n"
            "    cohort_metrics[CompetencyGap] >= 2\n"
            ")\n"
            "```\n\n"
            "💡 *Star Schema Rule:* Keep Fact tables (measurements/transactions) surrounded by Dimension tables (students, dates, roles) with single-direction 1-to-many relationships."
        )

    # DOCKER, KUBERNETES & DEVOPS
    if any(k in q for k in ["docker", "container", "kubernetes", "k8s", "ci/cd", "devops", "pipeline", "bash"]):
        return (
            f"### 🐳 Containerization & DevOps Fundamentals for {target_role}\n\n"
            "#### Why Docker?\n"
            "Docker packages an application and all its dependencies (Python version, C-libraries, system configs) into an isolated image, eliminating the *'it works on my machine'* dilemma.\n\n"
            "**Clean Dockerfile Pattern for Python Services:**\n"
            "```dockerfile\n"
            "FROM python:3.11-slim\n"
            "WORKDIR /app\n"
            "COPY requirements.txt .\n"
            "RUN pip install --no-cache-dir -r requirements.txt\n"
            "COPY . .\n"
            "EXPOSE 8000\n"
            "CMD [\"uvicorn\", \"main:app\", \"--host\", \"0.0.0.0\", \"--port\", \"8000\"]\n"
            "```\n\n"
            "**Kubernetes:** Takes hundreds of Docker containers and handles automated scaling, self-healing restarts, load balancing, and rolling updates."
        )

    # CYBERSECURITY, OWASP & ETHICAL HACKING
    if any(k in q for k in ["cyber", "security", "owasp", "sql injection", "xss", "penetration", "hacking", "encryption"]):
        return (
            f"### 🛡️ Cybersecurity & Web Application Defense\n\n"
            f"As an aspiring **{target_role}**, security must be baked into every layer:\n\n"
            "1. **SQL Injection (SQLi):** Attacker inserts malicious SQL into form inputs. *Defense: Always use Parameterized Queries or ORMs (SQLAlchemy, Prisma); never concatenate raw SQL strings!*\n"
            "2. **Cross-Site Scripting (XSS):** Injecting malicious JavaScript that executes in another user's browser. *Defense: Contextual output encoding and strict Content Security Policies (CSP).*\n"
            "3. **Broken Authentication & JWT Flaws:** Storing tokens insecurely or using weak HMAC secrets. *Defense: Use HTTP-only cookies, short-lived tokens, and refresh token rotation.*\n"
            "4. **Zero Trust Principle:** *'Never trust, always verify.'* Validate all inputs, enforce Role-Based Access Control (RBAC) on every endpoint, and encrypt data at rest and in transit (TLS 1.3)."
        )

    # DATA ENGINEERING, SPARK & KAFKA
    if any(k in q for k in ["spark", "pyspark", "kafka", "airflow", "lakehouse", "etl", "data engineering"]):
        return (
            f"### ⚡ Big Data Engineering & Stream Processing\n\n"
            "#### 1. Apache Spark (Distributed Processing):\n"
            "Splits massive datasets across a cluster of worker nodes, processing data in-memory 100x faster than disk-bound MapReduce.\n\n"
            "#### 2. Apache Kafka (Event Streaming):\n"
            "A high-throughput distributed commit log where producers publish events to topics, and consumers process messages asynchronously in real time.\n\n"
            "#### 3. Apache Airflow (Workflow Orchestration):\n"
            "Defines Directed Acyclic Graphs (DAGs) in pure Python to manage dependency execution, automated retries, and data pipeline scheduling."
        )

    # MOBILE & FLUTTER DEVELOPMENT
    if any(k in q for k in ["flutter", "dart", "mobile", "widget", "riverpod", "bloc", "android"]):
        return (
            f"### 📱 Cross-Platform Mobile Engineering with Flutter\n\n"
            "In Flutter, **Everything is a Widget!**\n\n"
            "- **StatelessWidget:** UI depends only on initial configuration and never changes dynamically.\n"
            "- **StatefulWidget:** Contains mutable state that triggers `setState()` to rebuild the element tree.\n"
            "- **State Management (Riverpod / Bloc):** Decouples business logic and network fetching from the UI layout, allowing predictable reactivity without prop drilling.\n\n"
            "```dart\n"
            "// Clean Flutter Widget Blueprint\n"
            "class SkillBadge extends StatelessWidget {\n"
            "  final String skillName;\n"
            "  const SkillBadge({super.key, required this.skillName});\n\n"
            "  @override\n"
            "  Widget build(BuildContext context) {\n"
            "    return Chip(label: Text(skillName), backgroundColor: Colors.red.shade100);\n"
            "  }\n"
            "}\n"
            "```"
        )

    # ROADMAP, SCHEDULE & HOW TO STUDY
    if any(k in q for k in ["study", "roadmap", "schedule", "week", "how to learn", "prepare", "advice", "plan"]):
        return (
            f"### 📅 Strategy for Week {current_week} of Your {target_role} Pathway\n\n"
            f"Your current milestone priorities should target: **{gaps_str}**.\n\n"
            "**Recommended Daily Routine (1.5 – 2 Hours/day):**\n"
            "1. **30 Mins — Conceptual Reading:** Read official documentation or architecture guides linked in Tab 4.\n"
            "2. **45 Mins — Hands-on Coding:** Write clean, modular code implementing the day's topic. Do not just watch videos—type out the code.\n"
            "3. **15 Mins — Git Hygiene:** Commit your progress to GitHub with meaningful commit messages (`git commit -m 'feat: implement vector search pipeline'`).\n"
            "4. **15 Mins — Review & Doubt Clearing:** Ask me any syntax bugs or logic confusions!\n\n"
            "Once you complete the weekly project, check off the milestone in Tab 4 and click **'Regenerate Roadmap'** to adapt the remaining weeks."
        )

    # CODE OR PRACTICAL EXAMPLE REQUEST
    if any(k in q for k in ["code", "example", "syntax", "snippet", "implement", "how to write"]):
        return (
            f"### 💻 Practical Production Pattern for {target_role}\n\n"
            "Here is an asynchronous, production-ready Python service pattern with error handling and logging:\n\n"
            "```python\n"
            "import asyncio\n"
            "import logging\n"
            "from typing import Dict, Any\n\n"
            "logging.basicConfig(level=logging.INFO)\n"
            "logger = logging.getLogger('SkillForgeEngine')\n\n"
            "async def evaluate_skill_readiness(skill: str, current_lvl: int, target_lvl: int) -> Dict[str, Any]:\n"
            "    try:\n"
            "        logger.info(f'Evaluating competency for: {skill}')\n"
            "        gap = max(0, target_lvl - current_lvl)\n"
            "        status = 'Mastered' if gap == 0 else ('Moderate' if gap == 1 else 'Critical')\n"
            "        await asyncio.sleep(0.05) # simulate fast async telemetry\n"
            "        return {'skill': skill, 'current': current_lvl, 'target': target_lvl, 'gap': gap, 'status': status}\n"
            "    except Exception as e:\n"
            "        logger.error(f'Evaluation failed: {e}')\n"
            "        raise\n\n"
            "# Run async loop\n"
            "if __name__ == '__main__':\n"
            "    result = asyncio.run(evaluate_skill_readiness('Agentic AI', current_lvl=2, target_lvl=5))\n"
            "    print('Result:', result)\n"
            "```\n\n"
            "Would you like me to explain how to integrate this with a SQLite database or a Streamlit UI?"
        )

    # DEFAULT COMPREHENSIVE MENTOR GUIDANCE
    return (
        f"### 👨‍🏫 AI Mentor Guidance on: *\"{query}\"*\n\n"
        f"As you prepare for the **{target_role}** role, analyzing this topic through an engineering lens is essential.\n\n"
        f"**Key Insights for Week {current_week}:**\n"
        f"- Connect this topic directly with your active critical gaps: **{gaps_str}**.\n"
        "- Focus on building a functional prototype rather than just reading abstract theories.\n"
        "- Ensure your solution handles edge cases, includes unit tests, and can be instrumented for telemetry.\n\n"
        "**How would you like to proceed?**\n"
        "- Ask: *'Explain [concept] with an analogy'* for conceptual intuition.\n"
        "- Ask: *'Show me code for [topic]'* for practical implementation.\n"
        "- Ask: *'Give me an interview question on [topic]'* to test your mastery!"
    )
