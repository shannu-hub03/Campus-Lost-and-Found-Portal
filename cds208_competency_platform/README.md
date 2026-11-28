# 🎓 AI-Powered Competency Gap & Personalized Learning Platform

[![Course](https://img.shields.io/badge/Course-CDS208%20Emerging%20Tools%20and%20Applications-8b1e2c)](https://saiuniversity.edu.in)
[![Institution](https://img.shields.io/badge/Institution-Sai%20University-blue)](https://saiuniversity.edu.in)
[![Project](https://img.shields.io/badge/Project%20No.-3-orange)](#)
[![Stack](https://img.shields.io/badge/Tech-Agentic%20AI%20%7C%20Streamlit%20%7C%20Power%20BI%20%7C%20Web-brightgreen)](#)
[![Evaluation](https://img.shields.io/badge/Faculty-Kartavya%20Satish%20Sonar-purple)](#)

> **CDS208: Emerging Tools and Applications — Final Project Submission**  
> **School of Computing and Data Science, Sai University**  
> **Team Size:** 4 Members

---

## 📌 1. Project Overview & Problem Statement

Modern university graduates frequently face a significant disconnect between standard academic curricula and rapidly evolving industry job competencies. Students often do not know:
1. **Where they stand:** What exact skills they lack compared to industry benchmarks for their dream job.
2. **What to study:** How to structure their self-learning in a focused, milestone-driven manner instead of consuming random video tutorials.
3. **How to measure progress:** Whether their study hours actually translate to validated competency gains.

### 💡 The Solution
The **AI-Powered Competency Gap & Personalized Learning Platform** is an end-to-end, multi-agent AI web application that:
- Ingests a learner's background, target career role, and self-ratings.
- Deploys **Agentic AI** to benchmark the learner against industry standards and calculate an exact **Competency Gap**.
- Generates a **Personalized 4-Week Learning Roadmap** with curated documentation, milestone mini-projects, and deliverables.
- Dynamically produces **Adaptive Scenario-Based Assessments** targeting identified weak competencies.
- Evaluates student quiz attempts with automated AI mentoring and feedback.
- Streams live telemetry to **Power BI** for cohort analytics, skill bottleneck detection, and executive reporting.

---

## 🏛️ 2. Multi-Agent AI System Architecture

```mermaid
flowchart TD
    subgraph Client ["Frontend & Web Layer (Streamlit + HTML/CSS)"]
        UI["Interactive Streamlit Web Portal (app.py)"]
        CSS["Custom Responsive CSS & Glassmorphism Cards (ui/styles.py)"]
        Radar["Interactive Plotly Radar & Gap Charts (ui/components.py)"]
    end

    subgraph Agents ["Agentic AI & Prompt Engineering Layer"]
        A1["Agent 1: Diagnostic & Gap Specialist"]
        A2["Agent 2: Roadmap Architect Agent"]
        A3["Agent 3: Adaptive Assessment Generator"]
        A4["Agent 4: Evaluation & Feedback Mentor"]
    end

    subgraph Data ["Data & Telemetry Layer"]
        DB[("SQLite Database (platform.db)")]
        CSV1[("Live Learner Telemetry (learner_telemetry.csv)")]
        CSV2[("Cohort Telemetry (cohort_metrics.csv)")]
    end

    subgraph BI ["Analytics & Business Intelligence Layer"]
        PBI["Power BI Desktop Dashboard"]
        DAX["Custom DAX Measures & Slicers"]
    end

    UI --> A1
    A1 --> A2
    A1 --> A3
    A3 --> UI
    UI --> A4
    A4 --> DB
    A4 --> CSV1
    CSV1 --> PBI
    CSV2 --> PBI
    PBI --> DAX
```

---

## 👥 3. 4-Member Team Role Distribution

| Member | Role Title | Key Contributions |
| :--- | :--- | :--- |
| **Member 1 (Lead)** | **Agentic AI & LLM Architect** | Designed prompt schemas, Chain-of-Thought prompts, multi-agent coordination (Agents 1–4), and Gemini API integration. |
| **Member 2** | **Full-Stack & Streamlit UI Lead** | Built the Streamlit web application, custom CSS/HTML responsive styling, Plotly radar visualizations, and session state. |
| **Member 3** | **Data Analytics & Power BI Lead** | Designed database schema, telemetry data pipelines, Power BI data model, and DAX metric formulas. |
| **Member 4** | **Assessment Engine & QA/DevOps Lead** | Built dynamic quiz generation logic, automated evaluation rubrics, Git feature branching, test automation, and docs. |

---

## 🛠️ 4. Course Technology Integration Matrix

| Course Component | Implementation in this Platform | Source Code Reference |
| :--- | :--- | :--- |
| **HTML, CSS & JavaScript** | Glassmorphism cards, metric badges, responsive banner, custom typography, Sai University branding. | [`ui/styles.py`](ui/styles.py), [`ui/components.py`](ui/components.py) |
| **Streamlit Application** | Reactive multi-page web application, interactive sliders, forms, expanders, Plotly graphs. | [`app.py`](app.py) |
| **Prompt Engineering & Agentic AI** | 4 specialized collaborating agents with structured JSON outputs, CoT reasoning, and error handling. | [`agents/`](agents/) |
| **Power BI & Data Analytics** | Automated telemetry logging, 120+ cohort records, DAX measures, and Power BI Ingestion Guide. | [`powerbi/`](powerbi/), [`data/`](data/) |
| **Git & GitHub** | Clean feature branching, documentation, unit verification tests, and reproducible setup. | [`test_platform.py`](test_platform.py), [`.gitignore`](.gitignore) |

---

## 🚀 5. Quickstart & Installation Guide

### Prerequisites
- Python 3.10+ (Tested on Python 3.11 / 3.14)
- Web browser (Chrome, Edge, Firefox)

### Step 1: Clone and Navigate
```bash
git clone <your-github-repo-url>
cd cds208_competency_platform
```

### Step 2: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 3: Run Verification Tests
```bash
python test_platform.py
```
*Expected Output: `🎉 ALL TESTS PASSED! Platform is 100% verified and operational.`*

### Step 4: Launch the Web Platform
```bash
streamlit run app.py
```
*The app will automatically open in your browser at `http://localhost:8501`.*

---

## 📊 6. Connecting to Power BI Desktop

1. Launch **Power BI Desktop**.
2. Click **Get Data** ➔ **Text/CSV** and select `data/cohort_metrics.csv`.
3. Open `powerbi/dax_measures.txt` and create the pre-built DAX measures (`PlatformReadinessPct`, `AverageCompetencyGap`, `MasteryRatePct`, etc.).
4. Follow the step-by-step layout guide in `powerbi/PowerBI_Setup_Guide.md` to recreate the executive dashboard.

---

## 🎯 7. Live Demonstration Script for Faculty Evaluation

During your 10-minute presentation to Prof. Kartavya Sonar:
1. **Tab 1 (Profile & Baseline):** Select *AI / Machine Learning Engineer*, adjust self-assessment sliders, and click **Run AI Competency Diagnostic**. Show how Agent 1 evaluates the input.
2. **Tab 2 (Gap Analysis):** Walk through the **Competency Radar Chart** and point out how the student's level (crimson) is benchmarked against industry target levels (blue dashed line).
3. **Tab 3 (Roadmap):** Reveal the AI-synthesized 4-week learning path, highlighting the weekly deliverables, mini-projects, and official resource links.
4. **Tab 4 (Adaptive Assessment):** Pick a critical gap (e.g. *Prompt Engineering & LLMs*), generate a 5-question test, answer the questions, and submit. Show Agent 4 providing qualitative feedback and updating the proficiency rating.
5. **Tab 5 (Power BI & Analytics):** Showcase the live cohort scatter plots, download `cohort_metrics.csv`, and switch to Power BI Desktop to demonstrate cross-filtering across 120 cohort records!

---

## 📜 8. Academic Integrity & AI Disclosure
This project is an original synthesis created for the CDS208 course at Sai University. All agentic architectures, database pipelines, CSS styles, and prompt schemas were custom-implemented to demonstrate meaningful integration of tools covered throughout the course.
