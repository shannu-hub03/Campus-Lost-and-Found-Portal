"""
Reusable UI Components and Plotly Visualizations for SkillForge AI.
"""

import streamlit as st
import plotly.graph_objects as go
import plotly.express as px
import pandas as pd

# Global Plotly configuration to eliminate floating zoom/modebar buttons blocking graphs
CLEAN_PLOTLY_CONFIG = {
    "displayModeBar": False,
    "displaylogo": False,
    "responsive": True,
    "scrollZoom": False
}

def render_banner(title="SkillForge AI",
                  subtitle="Intelligent Competency Gap & Personalized Learning Platform"):
    """Renders the top executive header banner without repetitive academic sub-badges."""
    st.markdown(f"""
    <div class="su-banner">
        <div>
            <h1 style="margin:0; font-size:2rem; font-weight:800; color:#ffffff !important;">🚀 {title}</h1>
            <p style="margin:0.25rem 0 0 0; font-size:1.02rem; color:#f8fafc !important; opacity:0.95;">{subtitle}</p>
        </div>
    </div>
    """, unsafe_allow_html=True)

def render_kpi_row(kpis):
    """
    Renders an executive row of KPI tiles.
    kpis: list of dicts [{'label': 'Readiness', 'value': '78%', 'color': '#8b1e2c'}]
    """
    cols = st.columns(len(kpis))
    for col, item in zip(cols, kpis):
        with col:
            color = item.get("color", "#8b1e2c")
            st.markdown(f"""
            <div class="kpi-box">
                <div class="kpi-number" style="color: {color};">{item['value']}</div>
                <div class="kpi-label">{item['label']}</div>
            </div>
            """, unsafe_allow_html=True)

def render_radar_chart(competency_analysis):
    """
    Renders an interactive Plotly Radar Chart comparing Current vs Target proficiency.
    Configured without the distracting floating modebar.
    """
    if not competency_analysis:
        st.info("No competency data available to plot radar chart.")
        return

    skills = [c["skill"] for c in competency_analysis]
    current = [c["current_level"] for c in competency_analysis]
    target = [c["target_level"] for c in competency_analysis]

    # Close the radar loop
    skills_closed = skills + [skills[0]]
    current_closed = current + [current[0]]
    target_closed = target + [target[0]]

    fig = go.Figure()

    fig.add_trace(go.Scatterpolar(
        r=target_closed,
        theta=skills_closed,
        fill='toself',
        fillcolor='rgba(37, 99, 235, 0.15)',
        line=dict(color='#2563eb', width=2, dash='dash'),
        name='Target Role Benchmark'
    ))

    fig.add_trace(go.Scatterpolar(
        r=current_closed,
        theta=skills_closed,
        fill='toself',
        fillcolor='rgba(139, 30, 44, 0.35)',
        line=dict(color='#8b1e2c', width=3),
        name='Your Current Proficiency'
    ))

    fig.update_layout(
        polar=dict(
            bgcolor='rgba(0,0,0,0)',
            radialaxis=dict(
                visible=True,
                range=[0, 5],
                tickvals=[1, 2, 3, 4, 5],
                ticktext=['1: Novice', '2: Adv Beg', '3: Competent', '4: Proficient', '5: Expert'],
                gridcolor='rgba(148, 163, 184, 0.3)'
            ),
            angularaxis=dict(
                gridcolor='rgba(148, 163, 184, 0.3)'
            )
        ),
        paper_bgcolor='rgba(0,0,0,0)',
        plot_bgcolor='rgba(0,0,0,0)',
        showlegend=True,
        title=dict(text="<b>Competency Radar: Current vs Target Level</b>", x=0.5),
        margin=dict(l=40, r=40, t=50, b=40),
        height=430,
        legend=dict(orientation="h", yanchor="bottom", y=-0.2, xanchor="center", x=0.5)
    )

    st.plotly_chart(fig, config=CLEAN_PLOTLY_CONFIG, use_container_width=True)

def render_gap_bar_chart(competency_analysis):
    """
    Renders a clean bar chart of skill gaps without floating zoom buttons.
    """
    if not competency_analysis:
        return

    df = pd.DataFrame(competency_analysis)
    df["status_color"] = df["status"].map({
        "Mastered": "#10b981",
        "Moderate Gap": "#f59e0b",
        "Critical Gap": "#ef4444"
    })

    fig = px.bar(
        df.sort_values(by="gap", ascending=True),
        x="gap",
        y="skill",
        orientation="h",
        color="status",
        color_discrete_map={
            "Mastered": "#10b981",
            "Moderate Gap": "#f59e0b",
            "Critical Gap": "#ef4444"
        },
        labels={"gap": "Competency Gap (Target - Current)", "skill": "Skill Domain"},
        title="<b>Identified Skill Gaps by Urgency</b>"
    )

    fig.update_layout(
        paper_bgcolor='rgba(0,0,0,0)',
        plot_bgcolor='rgba(0,0,0,0)',
        height=380,
        margin=dict(l=20, r=20, t=40, b=20),
        legend_title_text="Gap Category"
    )

    st.plotly_chart(fig, config=CLEAN_PLOTLY_CONFIG, use_container_width=True)

def render_roadmap_view(roadmap):
    """Renders structured week-by-week roadmap milestones."""
    modules = roadmap.get("weekly_modules", [])
    if not modules:
        st.info("No roadmap modules generated yet.")
        return

    st.markdown(f"**Roadmap Strategy:** {roadmap.get('overview', '')}")
    st.write("---")

    for mod in modules:
        week = mod.get("week", 1)
        title = mod.get("title", f"Week {week}")
        goal = mod.get("goal", "")
        hours = mod.get("estimated_hours", 10)
        topics = mod.get("key_topics", [])
        project = mod.get("practical_project", "")
        deliverable = mod.get("milestone_deliverable", "")
        resources = mod.get("resources", [])

        with st.expander(f"📌 {title} ({hours} hrs)", expanded=(week == 1)):
            st.markdown(f"**🎯 Learning Goal:** {goal}")
            
            c1, c2 = st.columns([1, 1])
            with c1:
                st.markdown("**Key Topics Covered:**")
                for t in topics:
                    st.markdown(f"- {t}")
            with c2:
                st.markdown("**Hands-on Project & Deliverable:**")
                st.info(f"🛠️ **Mini-Project:** {project}\n\n📦 **Deliverable:** {deliverable}")

            if resources:
                st.markdown("**Curated Study Materials:**")
                res_cols = st.columns(len(resources))
                for col, res in zip(res_cols, resources):
                    with col:
                        st.markdown(f"""
                        <div style="background:var(--secondary-background-color, rgba(128,128,128,0.1)); padding:0.6rem; border-radius:6px; border-left:3px solid #2563eb;">
                            <span style="font-size:0.75rem; opacity:0.8; font-weight:700;">{res.get('type', 'Resource')}</span><br>
                            <span style="font-size:0.9rem; font-weight:600;">{res.get('title', 'Study Guide')}</span><br>
                            <span style="font-size:0.8rem; color:#2563eb;">🔗 {res.get('url_label', 'Open Docs')}</span>
                        </div>
                        """, unsafe_allow_html=True)
