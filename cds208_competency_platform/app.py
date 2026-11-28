"""
SkillForge AI – Intelligent Competency Gap & Personalized Learning Platform
Final Project (Project #3) • Sai University
"""

import streamlit as st
import json
import pandas as pd
import plotly.express as px

# Configuration & paths
from config import (
    TAXONOMY_PATH, TELEMETRY_CSV_PATH, COHORT_CSV_PATH,
    get_api_key, is_api_key_configured
)
from services.db_service import (
    init_db, log_diagnostic, log_assessment, log_telemetry_row,
    get_recent_diagnostics, get_recent_assessments
)
from services.data_exporter import generate_cohort_data
from agents.diagnostic_agent import run_diagnostic_agent
from agents.roadmap_agent import run_roadmap_agent
from agents.assessment_agent import run_assessment_agent
from agents.evaluator_agent import run_evaluator_agent
from agents.chat_agent import get_mentor_response
from ui.styles import CUSTOM_CSS
from ui.components import (
    render_banner, render_kpi_row, render_radar_chart,
    render_gap_bar_chart, render_roadmap_view, CLEAN_PLOTLY_CONFIG
)

# Page configuration
st.set_page_config(
    page_title="SkillForge AI | Competency Gap & Learning Platform",
    page_icon="🚀",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Inject custom modern styles with dark/light mode and cursor pointer fixes
st.markdown(CUSTOM_CSS, unsafe_allow_html=True)

# Initialize database
init_db()

# Load expanded role taxonomy
@st.cache_data
def get_taxonomy():
    with open(TAXONOMY_PATH, "r", encoding="utf-8") as f:
        return json.load(f)

taxonomy = get_taxonomy()
roles_dict = taxonomy["roles"]
role_names = list(roles_dict.keys())

# Initialize session state variables
if "student_name" not in st.session_state:
    st.session_state.student_name = "Kothapalli Karthik"
if "student_id" not in st.session_state:
    st.session_state.student_id = "SU-CDS-2024-042"
if "target_role" not in st.session_state:
    st.session_state.target_role = role_names[0]
if "diagnostic_result" not in st.session_state:
    st.session_state.diagnostic_result = None
if "roadmap_result" not in st.session_state:
    st.session_state.roadmap_result = None
if "baseline_quiz" not in st.session_state:
    st.session_state.baseline_quiz = None
if "baseline_score" not in st.session_state:
    st.session_state.baseline_score = None
if "self_strengths" not in st.session_state:
    st.session_state.self_strengths = "Python, HTML/CSS, Git"
if "self_weaknesses" not in st.session_state:
    st.session_state.self_weaknesses = "RAG, Agentic AI, Power BI DAX"
if "completed_weeks" not in st.session_state:
    st.session_state.completed_weeks = []
if "chat_messages" not in st.session_state:
    st.session_state.chat_messages = [
        {"role": "assistant", "content": "Hello! I am your **SkillForge AI Learning Mentor**. Ask me any doubt about your roadmap topics, code examples, or how to prepare for your target career role!"}
    ]
if "api_key" not in st.session_state:
    st.session_state.api_key = get_api_key()

# -------------------------------------------------------------
# SIDEBAR
# -------------------------------------------------------------
with st.sidebar:
    st.markdown("""
    <div class="sidebar-header">
        <h3 style="margin:0; color:#8b1e2c; font-weight:800; letter-spacing:0.5px;">SAI UNIVERSITY</h3>
    </div>
    """, unsafe_allow_html=True)

    st.subheader("👤 Student Profile")
    st.session_state.student_name = st.text_input("Student Name", st.session_state.student_name)
    st.session_state.student_id = st.text_input("Student ID", st.session_state.student_id)
    
    selected_role = st.selectbox(
        "🎯 Target Career Role",
        role_names,
        index=role_names.index(st.session_state.target_role) if st.session_state.target_role in role_names else 0
    )
    # If target role changes, reset diagnostic to re-benchmark
    if selected_role != st.session_state.target_role:
        st.session_state.target_role = selected_role
        st.session_state.baseline_quiz = None
        st.session_state.diagnostic_result = None
        st.session_state.roadmap_result = None

    st.markdown("---")
    st.subheader("⚙️ AI Engine Status")
    user_key = st.text_input("Gemini API Key (Optional)", value=st.session_state.api_key, type="password")
    if user_key:
        st.session_state.api_key = user_key

    if is_api_key_configured(st.session_state.api_key):
        st.success("🟢 Gemini 2.5 Flash Active")
    else:
        st.info("🟡 Intelligent Simulator Engine (Offline Ready)")

    st.markdown("---")
    nav_choice = st.radio(
        "Navigation",
        [
            "1. 🎯 Career Role & Crucial Topics",
            "2. 📝 Diagnostic Assessment & Strengths",
            "3. 📊 Competency Gap Diagnostic",
            "4. 🗺️ Personalized Roadmap & Regeneration",
            "5. 🤖 AI Learning Mentor (Chat)",
            "6. 📈 Power BI & Analytics Telemetry"
        ]
    )

# -------------------------------------------------------------
# MAIN VIEW ROUTING
# -------------------------------------------------------------
render_banner(title="SkillForge AI", subtitle="Intelligent Competency Gap & Personalized Learning Platform")

# =============================================================
# TAB 1: CAREER ROLE & CRUCIAL TOPICS IN PRESENT SITUATION
# =============================================================
if "1. 🎯 Career Role" in nav_choice:
    st.markdown("### 🎯 Step 1: Target Career Selection & In-Demand Topics")
    st.markdown(
        f"You selected: **{st.session_state.target_role}**. "
        "Below is the **2026 industry demand analysis** and the **crucial topics** essential in the present job market."
    )

    role_info = roles_dict[st.session_state.target_role]

    st.markdown(f"""
    <div class="su-card" style="border-left: 5px solid #2563eb;">
        <h4 style="margin-top:0; color:#2563eb;">💼 2026 Industry Landscape & Market Demand</h4>
        <p style="font-size:1.05rem;">{role_info.get('market_demand', 'High industry requirement across technology sectors.')}</p>
    </div>
    """, unsafe_allow_html=True)

    st.markdown("#### 🔥 Crucial Industry Topics for this Career:")
    crucial_topics = role_info.get("crucial_topics", list(role_info["required_skills"].keys()))
    
    c_t1, c_t2 = st.columns(2)
    for idx, topic in enumerate(crucial_topics):
        target_col = c_t1 if idx % 2 == 0 else c_t2
        with target_col:
            st.markdown(f"""
            <div style="background:var(--secondary-background-color, rgba(128,128,128,0.1)); padding:0.85rem 1rem; border-radius:8px; margin-bottom:0.75rem; border-left:4px solid #8b1e2c;">
                <span style="font-weight:700; color:#8b1e2c;">Topic {idx+1}:</span> {topic}
            </div>
            """, unsafe_allow_html=True)

    st.write("---")
    st.markdown("#### 🚀 Ready for Step 2?")
    st.markdown("Next, the platform will generate a **baseline diagnostic quiz** on these crucial topics and ask you for your self-declared strengths and weaknesses.")
    if st.button("Proceed to Diagnostic Assessment & Strength Analysis ➔", type="primary", use_container_width=True):
        st.info("Switch to '2. 📝 Diagnostic Assessment & Strengths' in the sidebar.")

# =============================================================
# TAB 2: DIAGNOSTIC QUIZ & STRENGTH/WEAKNESS INTAKE
# =============================================================
elif "2. 📝 Diagnostic Assessment" in nav_choice:
    st.markdown("### 📝 Step 2: Diagnostic Assessment & Strengths/Weaknesses")
    st.markdown(
        "To discover your exact competency gaps, this step tests your objective knowledge on the crucial topics, "
        "and also asks what you consider your personal strengths and weaknesses."
    )

    # Part A: Self-Declared Strengths & Weaknesses
    st.markdown("#### 1. Self-Declared Strengths & Weaknesses")
    c_sw1, c_sw2 = st.columns(2)
    with c_sw1:
        st.session_state.self_strengths = st.text_input(
            "💪 What are your main STRENGTHS? (e.g., Python, SQL, HTML)",
            value=st.session_state.self_strengths
        )
    with c_sw2:
        st.session_state.self_weaknesses = st.text_input(
            "⚠️ What are your main WEAKNESSES? (e.g., RAG, Agentic AI, Power BI)",
            value=st.session_state.self_weaknesses
        )

    st.write("---")
    # Part B: Dynamic Baseline Quiz
    st.markdown(f"#### 2. Diagnostic Quiz on Crucial {st.session_state.target_role} Topics")
    st.caption("Answer the 5 scenario questions below so Agent 1 can objectively test your baseline level.")

    if st.session_state.baseline_quiz is None:
        with st.spinner("🤖 Agent 3 is generating your role diagnostic quiz..."):
            st.session_state.baseline_quiz = run_assessment_agent(
                target_role=st.session_state.target_role,
                skill_to_test="Role Baseline Diagnostic",
                difficulty="Intermediate",
                session_api_key=st.session_state.api_key
            )

    quiz = st.session_state.baseline_quiz
    questions = quiz.get("questions", [])

    with st.form("diagnostic_quiz_form"):
        user_responses = {}
        for q in questions:
            qid = q["id"]
            st.markdown(f"""
            <div class="quiz-card">
                <span style="font-weight:700; color:#8b1e2c;">Question {qid}:</span> {q['question']}
            </div>
            """, unsafe_allow_html=True)
            
            raw_options = q.get("options", {})
            if isinstance(raw_options, dict):
                formatted_opts = [f"{k}: {v}" for k, v in raw_options.items()]
            else:
                formatted_opts = [str(opt) for opt in raw_options]
            
            ans = st.radio(f"Select Answer for Q{qid}:", formatted_opts, key=f"diag_q_{qid}", index=0)
            user_responses[qid] = ans.split(":")[0].strip()

        diag_submitted = st.form_submit_button("🚀 Submit Diagnostic & Run Competency Analysis", type="primary", use_container_width=True)

    if diag_submitted:
        # Score quiz
        correct_cnt = sum(1 for q in questions if user_responses.get(q["id"]) == q["correct_answer"].strip().upper())
        st.session_state.baseline_score = correct_cnt

        with st.spinner("🤖 Agent 1 (Diagnostic Agent) is synthesizing your quiz score + strengths & weaknesses..."):
            diag = run_diagnostic_agent(
                student_name=st.session_state.student_name,
                target_role=st.session_state.target_role,
                quiz_score=correct_cnt,
                quiz_total=len(questions),
                self_strengths=st.session_state.self_strengths,
                self_weaknesses=st.session_state.self_weaknesses,
                session_api_key=st.session_state.api_key
            )
            st.session_state.diagnostic_result = diag
            st.session_state.roadmap_result = None # Force fresh roadmap

            # Log to DB and telemetry
            log_diagnostic(
                student_name=st.session_state.student_name,
                target_role=st.session_state.target_role,
                readiness_score=diag["readiness_score"],
                missing_skills=diag["critical_gaps"],
                strengths=diag["strengths"]
            )

            for item in diag["competency_analysis"]:
                log_telemetry_row(
                    student_name=st.session_state.student_name,
                    target_role=st.session_state.target_role,
                    domain=item.get("domain", "Core"),
                    skill_name=item["skill"],
                    curr_lvl=item["current_level"],
                    target_lvl=item["target_level"],
                    gap=item["gap"],
                    quiz_pct=round((correct_cnt/len(questions))*100, 1),
                    hours=0.0
                )

        st.success(f"✅ Diagnostic Completed! Baseline Score: {correct_cnt}/{len(questions)} ({round((correct_cnt/len(questions))*100, 1)}%). Calculated Readiness: {diag['readiness_score']}%.")
        st.info("👉 Switch to '3. 📊 Competency Gap Diagnostic' to view your radar chart and gaps!")

# =============================================================
# TAB 3: COMPETENCY GAP ANALYSIS & RADAR
# =============================================================
elif "3. 📊 Competency Gap" in nav_choice:
    st.markdown("### 📊 Step 3: Competency Gap Diagnostic & Radar Mapping")

    if not st.session_state.diagnostic_result:
        st.warning("⚠️ You haven't taken the diagnostic assessment yet. Running baseline calculation...")
        st.session_state.diagnostic_result = run_diagnostic_agent(
            st.session_state.student_name, st.session_state.target_role,
            self_strengths=st.session_state.self_strengths,
            self_weaknesses=st.session_state.self_weaknesses,
            session_api_key=st.session_state.api_key
        )

    diag = st.session_state.diagnostic_result
    readiness = diag.get("readiness_score", 0.0)
    analysis = diag.get("competency_analysis", [])
    crit_gaps = diag.get("critical_gaps", [])
    strengths = diag.get("strengths", [])

    # KPI Row
    kpis = [
        {"label": "Readiness Score", "value": f"{readiness}%", "color": "#10b981" if readiness >= 75 else "#8b1e2c"},
        {"label": "Critical Gaps", "value": f"{len(crit_gaps)}", "color": "#ef4444"},
        {"label": "Identified Strengths", "value": f"{len(strengths)}", "color": "#10b981"},
        {"label": "Total Competencies", "value": f"{len(analysis)}", "color": "#2563eb"}
    ]
    render_kpi_row(kpis)

    st.markdown(f"""
    <div class="su-card" style="border-left: 5px solid #8b1e2c;">
        <h4 style="margin-top:0; color:#8b1e2c;">💡 AI Diagnostic Synthesis</h4>
        <p style="font-size:1.05rem; line-height:1.6; color:var(--text-color, inherit) !important;">{diag.get('summary', '')}</p>
    </div>
    """, unsafe_allow_html=True)

    c1, c2 = st.columns([1, 1])
    with c1:
        render_radar_chart(analysis)
    with c2:
        render_gap_bar_chart(analysis)

    st.markdown("#### 📋 Detailed Competency Breakdown")
    df_table = pd.DataFrame(analysis)[["skill", "domain", "current_level", "target_level", "gap", "status"]]
    df_table.columns = ["Skill Name", "Domain", "Current Level (1-5)", "Target Benchmark (1-5)", "Gap Magnitude", "Status Category"]
    st.dataframe(df_table, use_container_width=True)

# =============================================================
# TAB 4: PERSONALIZED ROADMAP & WEEKLY REGENERATION
# =============================================================
elif "4. 🗺️ Personalized Roadmap" in nav_choice:
    st.markdown("### 🗺️ Step 4: Personalized 4-Week Roadmap & Adaptive Regeneration")
    st.markdown(
        "Synthesized by **Agent 2 (Roadmap Architect Agent)** specifically to close your identified competency gaps. "
        "As you complete weekly milestones, the platform analyzes your progress and **regenerates** your remaining roadmap!"
    )

    if not st.session_state.diagnostic_result:
        st.session_state.diagnostic_result = run_diagnostic_agent(
            st.session_state.student_name, st.session_state.target_role,
            self_strengths=st.session_state.self_strengths,
            self_weaknesses=st.session_state.self_weaknesses,
            session_api_key=st.session_state.api_key
        )

    if not st.session_state.roadmap_result:
        with st.spinner("🤖 Agent 2 is synthesizing your tailored 4-week roadmap..."):
            st.session_state.roadmap_result = run_roadmap_agent(
                st.session_state.student_name,
                st.session_state.target_role,
                st.session_state.diagnostic_result,
                completed_milestones=st.session_state.completed_weeks,
                session_api_key=st.session_state.api_key
            )

    render_roadmap_view(st.session_state.roadmap_result)

    st.write("---")
    st.markdown("#### 🔄 Weekly Milestone Tracker & Dynamic Roadmap Regeneration")
    st.markdown("Check off the milestones you have finished. The AI will analyze your learning progress and adapt the remaining weeks!")

    c_chk1, c_chk2 = st.columns(2)
    with c_chk1:
        w1 = st.checkbox("✅ Week 1 Milestone: Foundational Sprint & Core Gaps", value=1 in st.session_state.completed_weeks)
        w2 = st.checkbox("✅ Week 2 Milestone: Intermediate Tooling & Workflows", value=2 in st.session_state.completed_weeks)
    with c_chk2:
        w3 = st.checkbox("✅ Week 3 Milestone: Advanced Pipelines & Optimization", value=3 in st.session_state.completed_weeks)
        w4 = st.checkbox("✅ Week 4 Milestone: Capstone Project & Power BI Integration", value=4 in st.session_state.completed_weeks)

    new_completed = [i for i, checked in [(1, w1), (2, w2), (3, w3), (4, w4)] if checked]
    st.session_state.completed_weeks = new_completed

    progress_input = st.text_area(
        "Optional: Enter your current learning feedback or persistent doubts (e.g., 'Mastered RAG quickly, but need more practice on Tool Calling APIs'):",
        ""
    )

    if st.button("🔄 Analyze Progress & Regenerate Roadmap", type="primary", use_container_width=True):
        with st.spinner("🤖 Agent 2 is analyzing your progress and dynamically re-calibrating your roadmap..."):
            st.session_state.roadmap_result = run_roadmap_agent(
                st.session_state.student_name,
                st.session_state.target_role,
                st.session_state.diagnostic_result,
                completed_milestones=st.session_state.completed_weeks,
                progress_notes=progress_input,
                session_api_key=st.session_state.api_key
            )
        st.success("🎉 Roadmap successfully re-calibrated based on your latest learning velocity!")
        st.rerun()

# =============================================================
# TAB 5: AI LEARNING MENTOR (24/7 CHAT ASSISTANT)
# =============================================================
elif "5. 🤖 AI Learning Mentor" in nav_choice:
    st.markdown("### 🤖 24/7 AI Learning Mentor & Career Coach")
    st.markdown(
        f"Your personal AI mentor assisting you with **{st.session_state.target_role}** topics. "
        "Ask doubts, request code snippets, or get step-by-step guidance on your roadmap!"
    )

    crit_gaps = st.session_state.diagnostic_result.get("critical_gaps", []) if st.session_state.diagnostic_result else ["Modern Tools"]
    curr_week = max(1, len(st.session_state.completed_weeks) + 1) if st.session_state.completed_weeks else 1

    # Render conversation history
    for msg in st.session_state.chat_messages:
        avatar = "👨‍🎓" if msg["role"] == "user" else "🤖"
        with st.chat_message(msg["role"], avatar=avatar):
            st.markdown(msg["content"])

    # Chat Input
    if user_prompt := st.chat_input("Ask your mentor a question about your roadmap or topics..."):
        # Append user message
        st.session_state.chat_messages.append({"role": "user", "content": user_prompt})
        with st.chat_message("user", avatar="👨‍🎓"):
            st.markdown(user_prompt)

        # Generate AI Mentor response
        with st.chat_message("assistant", avatar="🤖"):
            with st.spinner("Thinking..."):
                reply = get_mentor_response(
                    user_query=user_prompt,
                    student_name=st.session_state.student_name,
                    target_role=st.session_state.target_role,
                    current_week=curr_week,
                    critical_gaps=crit_gaps,
                    chat_history=st.session_state.chat_messages,
                    session_api_key=st.session_state.api_key
                )
                st.markdown(reply)
                st.session_state.chat_messages.append({"role": "assistant", "content": reply})

# =============================================================
# TAB 6: POWER BI & ANALYTICS TELEMETRY
# =============================================================
elif "6. 📈 Power BI" in nav_choice:
    st.markdown("### 📈 Power BI & Cohort Telemetry Hub")
    st.markdown(
        "Demonstrates the **Data Analytics and Power BI** integration of the platform. "
        "All student diagnostics, learning velocity, and quiz scores are captured for executive analysis."
    )

    cohort_df = generate_cohort_data()

    c_m1, c_m2, c_m3, c_m4 = st.columns(4)
    with c_m1:
        st.metric("Total Cohort Records", len(cohort_df))
    with c_m2:
        st.metric("Avg Quiz Performance", f"{round(cohort_df['QuizScorePct'].mean(), 1)}%")
    with c_m3:
        st.metric("Avg Competency Gap", f"{round(cohort_df['CompetencyGap'].mean(), 2)} pts")
    with c_m4:
        st.metric("Total Study Hours", f"{int(round(cohort_df['HoursInvested'].sum(), 0))} hrs")

    t1, t2 = st.columns(2)
    with t1:
        fig_bar = px.bar(
            cohort_df.groupby("SkillDomain")["CompetencyGap"].mean().reset_index(),
            x="SkillDomain",
            y="CompetencyGap",
            title="<b>Average Competency Gap by Domain</b>",
            color="CompetencyGap",
            color_continuous_scale="Reds"
        )
        fig_bar.update_layout(paper_bgcolor='rgba(0,0,0,0)', plot_bgcolor='rgba(0,0,0,0)', margin=dict(l=30, r=20, t=40, b=30))
        st.plotly_chart(fig_bar, config=CLEAN_PLOTLY_CONFIG, use_container_width=True)

    with t2:
        fig_scatter = px.scatter(
            cohort_df,
            x="HoursInvested",
            y="QuizScorePct",
            color="Status",
            title="<b>Quiz Score vs Study Hours Invested</b>",
            color_discrete_map={"Mastered": "#10b981", "In Progress": "#f59e0b", "Critical Gap": "#ef4444"},
            hover_data=["StudentName", "SkillName"]
        )
        fig_scatter.update_layout(paper_bgcolor='rgba(0,0,0,0)', plot_bgcolor='rgba(0,0,0,0)', margin=dict(l=30, r=20, t=40, b=30))
        st.plotly_chart(fig_scatter, config=CLEAN_PLOTLY_CONFIG, use_container_width=True)

    st.markdown("#### 📥 Power BI Telemetry Export")
    c_pbi1, c_pbi2 = st.columns(2)
    with c_pbi1:
        st.download_button(
            label="📥 Download cohort_metrics.csv for Power BI",
            data=cohort_df.to_csv(index=False).encode("utf-8"),
            file_name="cohort_metrics.csv",
            mime="text/csv",
            use_container_width=True
        )
    with c_pbi2:
        if st.button("🔄 Synthesize Fresh Cohort Records", use_container_width=True):
            generate_cohort_data(force_regenerate=True)
            st.success("New cohort dataset synthesized!")
            st.rerun()

    st.markdown("#### 📋 Raw Telemetry Preview (First 15 Rows)")
    st.dataframe(cohort_df.head(15), use_container_width=True)
