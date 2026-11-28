"""
Modern CSS and responsive styling for the SkillForge AI Platform.
Provides full Dark Mode and Light Mode theme compatibility,
custom glassmorphism surfaces, pointer cursor fixes, and Sai University brand accents.
"""

CUSTOM_CSS = """
<style>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

:root {
    --primary-color: #8b1e2c;       /* Sai University Crimson */
    --primary-hover: #a12334;
    --secondary-color: #2563eb;
    --badge-green: #10b981;
    --badge-amber: #f59e0b;
    --badge-red: #ef4444;
}

html, body, [class*="css"] {
    font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
}

/* Force pointer cursor on all dropdowns, down-arrow marks, and interactive elements */
div[data-testid="stSelectbox"],
div[data-testid="stSelectbox"] *,
div[data-baseweb="select"],
div[data-baseweb="select"] *,
div[role="combobox"],
div[role="combobox"] *,
div[data-baseweb="icon"],
div[data-baseweb="icon"] *,
svg[data-baseweb="icon"],
svg[data-baseweb="icon"] *,
svg,
svg path,
.stSelectbox,
.stSelectbox * {
    cursor: pointer !important;
}

/* Glassmorphism Card Style - adaptive to both dark and light mode */
.su-card {
    background-color: var(--secondary-background-color, rgba(128, 128, 128, 0.08)) !important;
    border: 1px solid rgba(148, 163, 184, 0.28) !important;
    border-radius: 14px;
    padding: 1.5rem;
    margin-bottom: 1.25rem;
    box-shadow: 0 4px 16px -2px rgba(0, 0, 0, 0.05);
    color: var(--text-color, inherit) !important;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.su-card:hover {
    box-shadow: 0 8px 24px -4px rgba(0, 0, 0, 0.08);
}

.su-card p, .su-card span, .su-card li, .su-card div, .su-card h4, .su-card h3 {
    color: var(--text-color, inherit) !important;
}

/* Top Executive Banner */
.su-banner {
    background: linear-gradient(135deg, #8b1e2c 0%, #3b0764 100%);
    color: #ffffff !important;
    padding: 1.5rem 1.75rem;
    border-radius: 16px;
    margin-bottom: 1.5rem;
    box-shadow: 0 10px 25px -5px rgba(139, 30, 44, 0.3);
}

.su-banner h1 {
    color: #ffffff !important;
    font-size: 2.1rem;
    font-weight: 800;
    margin-bottom: 0.25rem;
    letter-spacing: -0.02em;
}

.su-banner p {
    color: #f8fafc !important;
    font-size: 1.05rem;
    margin-bottom: 0;
    opacity: 0.95;
}

/* Metric Pill Badges */
.badge-pill {
    display: inline-block;
    padding: 0.35rem 0.85rem;
    border-radius: 9999px;
    font-size: 0.85rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.03em;
}

.badge-mastered {
    background-color: rgba(16, 185, 129, 0.2);
    color: #10b981;
    border: 1px solid #10b981;
}

.badge-moderate {
    background-color: rgba(245, 158, 11, 0.2);
    color: #f59e0b;
    border: 1px solid #f59e0b;
}

.badge-critical {
    background-color: rgba(239, 68, 68, 0.2);
    color: #ef4444;
    border: 1px solid #ef4444;
}

/* Week Roadmap Card */
.roadmap-week-card {
    border-left: 5px solid #8b1e2c !important;
    background-color: var(--secondary-background-color, rgba(128, 128, 128, 0.08)) !important;
    border-radius: 8px 12px 12px 8px;
    padding: 1.25rem;
    margin-bottom: 1rem;
    color: var(--text-color, inherit) !important;
}

/* Quiz Option Card */
.quiz-card {
    background-color: var(--secondary-background-color, rgba(128, 128, 128, 0.08)) !important;
    border: 1px solid rgba(148, 163, 184, 0.3) !important;
    border-radius: 12px;
    padding: 1.25rem;
    margin-bottom: 1rem;
    color: var(--text-color, inherit) !important;
}

.quiz-card span, .quiz-card p {
    color: var(--text-color, inherit) !important;
}

/* Sidebar Branding */
.sidebar-header {
    text-align: center;
    padding: 0.75rem 0;
    border-bottom: 1px solid rgba(148, 163, 184, 0.2);
    margin-bottom: 1rem;
}

/* KPI Box */
.kpi-container {
    display: flex;
    gap: 1rem;
    margin-bottom: 1.5rem;
    flex-wrap: wrap;
}

.kpi-box {
    flex: 1;
    min-width: 170px;
    background-color: var(--secondary-background-color, rgba(128, 128, 128, 0.08)) !important;
    border: 1px solid rgba(148, 163, 184, 0.25) !important;
    border-radius: 12px;
    padding: 1.25rem;
    text-align: center;
    box-shadow: 0 2px 8px rgba(0,0,0,0.03);
    color: var(--text-color, inherit) !important;
}

.kpi-number {
    font-size: 2rem;
    font-weight: 800;
    margin-bottom: 0.25rem;
}

.kpi-label {
    font-size: 0.82rem;
    font-weight: 600;
    opacity: 0.8;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-color, inherit) !important;
}

/* Streamlit button styling */
div.stButton > button {
    border-radius: 8px;
    font-weight: 600;
    transition: all 0.2s ease;
    cursor: pointer !important;
}

div.stButton > button:hover {
    border-color: #8b1e2c;
    color: #8b1e2c;
}

div.stButton > button[kind="primary"] {
    background-color: #8b1e2c;
    border-color: #8b1e2c;
    color: white !important;
}

div.stButton > button[kind="primary"]:hover {
    background-color: #a12334;
    border-color: #a12334;
    color: white !important;
}

/* Dark mode explicit high-contrast overrides */
@media (prefers-color-scheme: dark) {
    .su-card, .kpi-box, .quiz-card, .roadmap-week-card {
        background-color: rgba(30, 41, 59, 0.8) !important;
        border-color: #334155 !important;
        color: #f8fafc !important;
    }
    .su-card p, .su-card span, .su-card li, .kpi-label {
        color: #e2e8f0 !important;
    }
}
</style>
"""
