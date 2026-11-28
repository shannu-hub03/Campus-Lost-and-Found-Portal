"""
Agent 3: Adaptive Assessment Generator Agent.
Generates scenario-based technical questions for all 8 career tracks:
1. AI / Machine Learning Engineer
2. Full-Stack Web Developer
3. Data Analyst & BI Specialist
4. Cloud & DevOps Engineer
5. Cybersecurity & Ethical Hacking Specialist
6. Data Engineer & Big Data Architect
7. Mobile App Developer (Flutter & Android)
8. Agentic AI & Prompt Systems Architect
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

def run_assessment_agent(target_role, skill_to_test="Role Baseline Diagnostic", difficulty="Intermediate", num_questions=5, session_api_key=None):
    """
    Executes Agent 3 to dynamically generate targeted assessment questions.
    """
    if is_api_key_configured(session_api_key) and genai is not None:
        try:
            api_key = get_api_key(session_api_key)
            client = genai.Client(api_key=api_key)

            prompt = f"""
You are the **Adaptive Assessment Generator Agent** for CDS208.
Generate {num_questions} challenging, scenario-based technical multiple-choice questions.

Parameters:
- Target Career Role: {target_role}
- Focus Area / Skill Under Test: {skill_to_test} (If 'Role Baseline Diagnostic', generate across the role's modern in-demand topics)
- Difficulty Level: {difficulty}

Guidelines:
1. Questions should test conceptual depth, real-world bug troubleshooting, or architectural decisions.
2. Include realistic code snippets or system design scenarios where applicable.
3. Provide 4 distinct options (A, B, C, D) with plausible distractors.
4. Provide the correct answer key ("A", "B", "C", or "D") and a detailed conceptual explanation.

Return STRICTLY a JSON object matching this schema:
{{
  "skill": "{skill_to_test}",
  "difficulty": "{difficulty}",
  "questions": [
    {{
      "id": 1,
      "question": "<Scenario or code-based question>",
      "options": {{
        "A": "<Option A>",
        "B": "<Option B>",
        "C": "<Option C>",
        "D": "<Option D>"
      }},
      "correct_answer": "A",
      "explanation": "<Why this option is correct and why other options are flaws>"
    }}
  ]
}}
"""
            response = client.models.generate_content(
                model=DEFAULT_MODEL,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.4,
                    response_mime_type="application/json"
                )
            )
            cleaned = clean_json_response(response.text)
            return json.loads(cleaned)
        except Exception as e:
            print(f"[AssessmentAgent] Gemini call notice ({e}), using curated question bank.")

    return _get_fallback_questions(skill_to_test, difficulty, target_role)

def _get_fallback_questions(skill, difficulty, target_role=""):
    """Curated scenario questions for all 8 career tracks."""
    tr = target_role.lower()

    if "cyber" in tr or "security" in tr:
        questions = [
            {
                "id": 1,
                "question": "Which HTTP security header mitigates Cross-Site Scripting (XSS) by restricting the sources from which scripts and resources can be loaded?",
                "options": {
                    "A": "X-Frame-Options",
                    "B": "Content-Security-Policy (CSP)",
                    "C": "Strict-Transport-Security (HSTS)",
                    "D": "Access-Control-Allow-Origin"
                },
                "correct_answer": "B",
                "explanation": "Content-Security-Policy (CSP) allows server administrators to declare approved domains from which browsers are permitted to execute dynamic scripts."
            },
            {
                "id": 2,
                "question": "An attacker manipulates an input field by appending `' OR 1=1 --`. What vulnerability are they exploiting, and what is the primary fix?",
                "options": {
                    "A": "Buffer Overflow; fix by allocating larger arrays",
                    "B": "SQL Injection; fix by using Parameterized Queries or Prepared Statements",
                    "C": "CSRF; fix by adding CAPTCHAs",
                    "D": "DNS Spoofing; fix by restarting DNS servers"
                },
                "correct_answer": "B",
                "explanation": "This is a classic SQL injection payload. Parameterized queries ensure the database treats input strictly as literal data rather than executable SQL logic."
            },
            {
                "id": 3,
                "question": "In Public Key Cryptography (Asymmetric), what key is used to decrypt a message that was encrypted using Alice's public key?",
                "options": {
                    "A": "Bob's public key",
                    "B": "Alice's private key",
                    "C": "A shared symmetric AES key",
                    "D": "The CA root certificate"
                },
                "correct_answer": "B",
                "explanation": "In asymmetric cryptography, data encrypted with a party's public key can only be decrypted by that party's corresponding private key."
            },
            {
                "id": 4,
                "question": "What is the primary difference between a Network Vulnerability Scanner (like Nessus) and a Web Proxy (like Burp Suite)?",
                "options": {
                    "A": "Nessus scans open ports and unpatched OS services; Burp Suite intercepts and manipulates HTTP/S web application requests",
                    "B": "Burp Suite can only run on Linux",
                    "C": "Nessus is exclusively for Wi-Fi cracking",
                    "D": "There is no difference"
                },
                "correct_answer": "A",
                "explanation": "Nessus scans infrastructure, listening ports, and known CVEs. Burp Suite is a web proxy used for interactive application-layer penetration testing."
            },
            {
                "id": 5,
                "question": "In Zero Trust architecture, what is the core governing rule regarding network boundaries?",
                "options": {
                    "A": "Trust any request originating from the internal corporate VPN",
                    "B": "Never trust, always verify every user, device, and API call regardless of network location",
                    "C": "Disable all firewalls",
                    "D": "Use the same password for all database clusters"
                },
                "correct_answer": "B",
                "explanation": "Zero Trust assumes breach and mandates continuous cryptographic authentication, least privilege access, and micro-segmentation."
            }
        ]
    elif "data engineer" in tr or "big data" in tr:
        questions = [
            {
                "id": 1,
                "question": "In Apache Spark, what is the key performance difference between a Transformation and an Action?",
                "options": {
                    "A": "Transformations are executed immediately; Actions are lazy",
                    "B": "Transformations are lazily evaluated, building a DAG; Actions trigger the actual physical execution plan across the cluster",
                    "C": "Actions cannot return data to the driver",
                    "D": "Transformations always write to disk"
                },
                "correct_answer": "B",
                "explanation": "Spark uses lazy evaluation. Operations like map() and filter() construct the execution DAG, while count() or collect() trigger execution."
            },
            {
                "id": 2,
                "question": "In Apache Kafka, what happens when a topic has 4 partitions and a Consumer Group contains 6 active consumers?",
                "options": {
                    "A": "Kafka crashes due to overflow",
                    "B": "4 consumers are assigned 1 partition each; 2 consumers remain idle as hot standbys",
                    "C": "Messages are duplicated to all 6 consumers",
                    "D": "Kafka automatically creates 2 extra partitions"
                },
                "correct_answer": "B",
                "explanation": "A single partition in a consumer group can only be consumed by one consumer at a time to preserve ordered processing; extra consumers remain idle."
            },
            {
                "id": 3,
                "question": "What is the primary architectural advantage of an open Data Lakehouse (e.g., Delta Lake or Apache Iceberg) over a traditional data lake?",
                "options": {
                    "A": "It converts all data to plain text CSV",
                    "B": "It brings ACID transactional guarantees, schema enforcement, and time-travel versioning directly onto cheap cloud object storage",
                    "C": "It eliminates the need for any data pipelines",
                    "D": "It only works with SQLite"
                },
                "correct_answer": "B",
                "explanation": "Lakehouses provide ACID transactions, metadata indexing, and version rollback on top of Parquet files in S3/GCS."
            },
            {
                "id": 4,
                "question": "In Apache Airflow, what does it mean when a task has a 'trigger_rule=all_done'?",
                "options": {
                    "A": "It executes only if all upstream tasks succeeded",
                    "B": "It executes once all upstream tasks have finished, regardless of whether they succeeded, failed, or were skipped",
                    "C": "It pauses the DAG forever",
                    "D": "It runs before the DAG starts"
                },
                "correct_answer": "B",
                "explanation": "'all_done' fires the downstream task as soon as all parents terminate, making it ideal for cleanup, alerting, or teardown tasks."
            },
            {
                "id": 5,
                "question": "When optimizing a SQL query joining a 100GB Fact table with a 5MB Dimension table in Spark, what join strategy avoids expensive network shuffling?",
                "options": {
                    "A": "Sort-Merge Join",
                    "B": "Broadcast Hash Join (Map-Side Join)",
                    "C": "Cartesian Cross Join",
                    "D": "Full Outer Disjoint Join"
                },
                "correct_answer": "B",
                "explanation": "Broadcasting the small dimension table copies it to every worker node, eliminating network shuffle across the massive fact table partitions."
            }
        ]
    elif "mobile" in tr or "flutter" in tr or "android" in tr:
        questions = [
            {
                "id": 1,
                "question": "In Flutter, why is invoking `setState()` inside a Widget's `build()` method considered a critical bug?",
                "options": {
                    "A": "It causes a compiler syntax error",
                    "B": "It triggers an infinite recursive rebuild loop and crashes the Flutter engine",
                    "C": "It disables hot reload permanently",
                    "D": "It deletes the app cache"
                },
                "correct_answer": "B",
                "explanation": "setState() requests a build(); calling it inside build() causes endless re-triggering of build(), throwing a framework exception."
            },
            {
                "id": 2,
                "question": "In Dart, what is the purpose of the `Future` and `async/await` keywords?",
                "options": {
                    "A": "To create multi-threaded C++ subprocesses",
                    "B": "To handle asynchronous non-blocking operations without freezing the 60fps main UI thread",
                    "C": "To compress image assets",
                    "D": "To declare database schemas"
                },
                "correct_answer": "B",
                "explanation": "Dart is single-threaded with an event loop. async/await allows network and disk I/O to run without stalling UI rendering."
            },
            {
                "id": 3,
                "question": "What is the primary difference between `Provider` and `Riverpod` in modern Flutter state management?",
                "options": {
                    "A": "Riverpod is compile-safe, does not depend on the BuildContext tree, and allows declaring global providers safely",
                    "B": "Provider only works on Android; Riverpod only works on iOS",
                    "C": "Riverpod requires paid licenses",
                    "D": "Provider cannot store integers"
                },
                "correct_answer": "A",
                "explanation": "Riverpod redesigns Provider from scratch to eliminate BuildContext dependence, prevent ProviderNotFoundExceptions, and catch errors at compile time."
            },
            {
                "id": 4,
                "question": "Which widget should be used to display a scrolling list of 1,000 items with optimal memory performance in Flutter?",
                "options": {
                    "A": "SingleChildScrollView containing a Column",
                    "B": "ListView.builder()",
                    "C": "Row containing Containers",
                    "D": "Stack"
                },
                "correct_answer": "B",
                "explanation": "ListView.builder() lazily constructs items only when they are scrolled into the viewport, avoiding massive RAM spikes."
            },
            {
                "id": 5,
                "question": "How should sensitive user credentials (like API auth tokens) be stored on a mobile device?",
                "options": {
                    "A": "Plain text in SharedPreferences / UserDefaults",
                    "B": "Using flutter_secure_storage (Keychain on iOS and EncryptedSharedPreferences/KeyStore on Android)",
                    "C": "Hardcoded in pubspec.yaml",
                    "D": "In a public .txt file in the Downloads folder"
                },
                "correct_answer": "B",
                "explanation": "flutter_secure_storage leverages hardware-backed encryption (Apple Keychain and Android Keystore) to store secrets securely."
            }
        ]
    elif "cloud" in tr or "devops" in tr:
        questions = [
            {
                "id": 1,
                "question": "In Docker, what is the primary advantage of a Multi-Stage Build?",
                "options": {
                    "A": "It makes containers run on multiple operating systems simultaneously",
                    "B": "It separates the build environment (compilers, SDKs) from the final minimal runtime image, reducing image size by up to 90%",
                    "C": "It bypasses Docker daemon authentication",
                    "D": "It encrypts all network packets"
                },
                "correct_answer": "B",
                "explanation": "Multi-stage builds leave behind heavy compilers and build dependencies, copying only the compiled artifacts into a lightweight distroless/slim image."
            },
            {
                "id": 2,
                "question": "In Kubernetes, which object ensures that a specified number of identical pod replicas are running at all times?",
                "options": {
                    "A": "ConfigMap",
                    "B": "Deployment (backed by a ReplicaSet)",
                    "C": "Ingress",
                    "D": "PersistentVolumeClaim"
                },
                "correct_answer": "B",
                "explanation": "Deployments declare the desired state and manage ReplicaSets to maintain the target number of healthy pods."
            },
            {
                "id": 3,
                "question": "What is the key principle of Infrastructure as Code (IaC) using Terraform?",
                "options": {
                    "A": "Configuring cloud resources manually in the AWS web console",
                    "B": "Declaring desired infrastructure state in declarative configuration files that can be versioned and reviewed in Git",
                    "C": "Running bash commands in a loop without state tracking",
                    "D": "Deleting databases on each commit"
                },
                "correct_answer": "B",
                "explanation": "Terraform manages cloud infrastructure through declarative HCL files, keeping state files to plan and apply changes reproducibly."
            },
            {
                "id": 4,
                "question": "In a modern CI/CD pipeline, what is the difference between Continuous Delivery and Continuous Deployment?",
                "options": {
                    "A": "Delivery requires manual approval before release to production; Deployment releases automatically to production once tests pass",
                    "B": "Delivery only works on Fridays",
                    "C": "Deployment is only for databases",
                    "D": "There is no difference"
                },
                "correct_answer": "A",
                "explanation": "Continuous Delivery keeps code production-ready with automated testing but awaits human approval for deployment; Continuous Deployment ships automatically."
            },
            {
                "id": 5,
                "question": "Which Linux signal does Kubernetes send to a pod container first to give it time to shut down gracefully before sending SIGKILL?",
                "options": {
                    "A": "SIGSTOP",
                    "B": "SIGTERM (Signal 15)",
                    "C": "SIGHUP",
                    "D": "SIGINT"
                },
                "correct_answer": "B",
                "explanation": "Kubernetes sends SIGTERM to allow processes to close active connections and finish in-flight requests. If it doesn't terminate within terminationGracePeriodSeconds, SIGKILL is sent."
            }
        ]
    elif "analyst" in tr or "bi" in tr:
        questions = [
            {
                "id": 1,
                "question": "In Power BI data modeling, what is the difference between a Calculated Column and a DAX Measure?",
                "options": {
                    "A": "Calculated columns are evaluated in row context during data refresh and consume RAM; Measures are evaluated on-the-fly in filter context",
                    "B": "Measures take up permanent disk storage; calculated columns calculate dynamically",
                    "C": "Calculated columns cannot use mathematical operators",
                    "D": "Measures can only calculate text values"
                },
                "correct_answer": "A",
                "explanation": "Calculated columns generate physical rows in the tabular database model upon data refresh. DAX measures compute dynamically based on active visual filters."
            },
            {
                "id": 2,
                "question": "Which DAX function is used to modify or override the default filter context of an expression in Power BI?",
                "options": {
                    "A": "FILTER",
                    "B": "CALCULATE",
                    "C": "SUMX",
                    "D": "RELATEDTABLE"
                },
                "correct_answer": "B",
                "explanation": "CALCULATE is the single most powerful function in DAX because it transitions row context to filter context and can add, remove, or alter filter conditions."
            },
            {
                "id": 3,
                "question": "In star schema data modeling for Power BI, what is the best practice relationship between Fact tables and Dimension tables?",
                "options": {
                    "A": "Many-to-Many bidirectional cross filtering",
                    "B": "One-to-Many relationship with single-direction filtering from Dimension (One) to Fact (Many)",
                    "C": "One-to-One bidirectional relationship",
                    "D": "No relationships; keep all tables disconnected"
                },
                "correct_answer": "B",
                "explanation": "A clean star schema features 1-to-many relationships where dimension tables filter fact tables in a single direction, optimizing query performance."
            },
            {
                "id": 4,
                "question": "In SQL, which clause is evaluated BEFORE the SELECT statement when filtering grouped aggregated rows?",
                "options": {
                    "A": "WHERE",
                    "B": "HAVING",
                    "C": "ORDER BY",
                    "D": "LIMIT"
                },
                "correct_answer": "B",
                "explanation": "HAVING filters groups created by GROUP BY, and is evaluated before SELECT and ORDER BY."
            },
            {
                "id": 5,
                "question": "When working with Pandas for data cleaning before Power BI ingestion, what method replaces missing values in a column?",
                "options": {
                    "A": "df.dropna()",
                    "B": "df.fillna()",
                    "C": "df.replace_nulls()",
                    "D": "df.clean()"
                },
                "correct_answer": "B",
                "explanation": "df.fillna() imputes missing NaN values with designated constants, means, medians, or backfilled data."
            }
        ]
    elif "web" in tr or "full-stack" in tr:
        questions = [
            {
                "id": 1,
                "question": "In modern full-stack web applications, what is the primary role of stateless JSON Web Tokens (JWT)?",
                "options": {
                    "A": "To compress image files before uploading",
                    "B": "To securely transmit verified user identity and role claims between client and server without storing server sessions",
                    "C": "To compile CSS code into JavaScript",
                    "D": "To replace SQL databases"
                },
                "correct_answer": "B",
                "explanation": "JWTs cryptographically sign user claims and identity, enabling stateless, horizontally scalable authentication across microservices."
            },
            {
                "id": 2,
                "question": "In responsive CSS design, what is the key difference between CSS Flexbox and CSS Grid?",
                "options": {
                    "A": "Flexbox is designed for 1-dimensional layouts (row or column); Grid is designed for 2-dimensional layouts (rows and columns simultaneously)",
                    "B": "Grid only works in dark mode",
                    "C": "Flexbox cannot align items vertically",
                    "D": "There is no difference"
                },
                "correct_answer": "A",
                "explanation": "Flexbox excels at 1D components (navbars, card rows), while CSS Grid handles full 2D page wireframes."
            },
            {
                "id": 3,
                "question": "In Streamlit, how is state preserved across user interactions without re-initializing variables?",
                "options": {
                    "A": "Using global variables",
                    "B": "Using st.session_state dictionary",
                    "C": "Reloading browser cookies",
                    "D": "Writing to Windows registry"
                },
                "correct_answer": "B",
                "explanation": "Streamlit provides st.session_state to retain state across script reruns for an active user session."
            },
            {
                "id": 4,
                "question": "In modern JavaScript, what does `Promise.all()` do when one of the passed promises rejects?",
                "options": {
                    "A": "It waits for all other promises to resolve successfully",
                    "B": "It immediately rejects with the reason of the first promise that rejected (fail-fast)",
                    "C": "It ignores the error and returns null",
                    "D": "It re-executes the failed promise in an infinite loop"
                },
                "correct_answer": "B",
                "explanation": "Promise.all is all-or-nothing: if any single promise rejects, the entire returned promise immediately rejects."
            },
            {
                "id": 5,
                "question": "Which Git command creates and switches to a dedicated feature branch to keep main stable?",
                "options": {
                    "A": "git checkout -b feature/new-module",
                    "B": "git merge main",
                    "C": "git push --force",
                    "D": "git reset --hard"
                },
                "correct_answer": "A",
                "explanation": "git checkout -b creates and checks out the new branch in one step, ensuring main remains production-ready."
            }
        ]
    else: # Default AI / Machine Learning & Agentic AI
        questions = [
            {
                "id": 1,
                "question": "In production Generative AI, what is the primary purpose of a Vector Database in a RAG architecture?",
                "options": {
                    "A": "To compress neural network weights into 8-bit quantized format",
                    "B": "To index high-dimensional embeddings for fast semantic cosine-similarity search",
                    "C": "To replace relational databases for user passwords",
                    "D": "To train transformer models from scratch"
                },
                "correct_answer": "B",
                "explanation": "Vector databases store embedding representations of text chunks and compute nearest-neighbor similarity (e.g. cosine distance) to retrieve relevant context at query time."
            },
            {
                "id": 2,
                "question": "When designing an autonomous AI Agent with Tool Calling capabilities, what is the ReAct loop?",
                "options": {
                    "A": "A JavaScript DOM rendering cycle for Streamlit",
                    "B": "Interleaving verbal Reasoning (thought) with Action (tool call) and Observation (environment feedback)",
                    "C": "A database rollback mechanism",
                    "D": "A loss function for gradient descent"
                },
                "correct_answer": "B",
                "explanation": "The ReAct (Reasoning + Acting) loop allows the model to ponder its strategy, call an external API/tool, observe the returned result, and decide the next step."
            },
            {
                "id": 3,
                "question": "Which prompting technique is most effective for complex multi-step mathematical or logical deductions?",
                "options": {
                    "A": "Zero-shot direct prompting",
                    "B": "Chain-of-Thought (CoT) prompting",
                    "C": "Prompt injection",
                    "D": "Decreasing context window size"
                },
                "correct_answer": "B",
                "explanation": "Chain-of-Thought prompts the model to articulate intermediate reasoning steps before arriving at a final answer, drastically boosting accuracy."
            },
            {
                "id": 4,
                "question": "In Python, which data structure provides O(1) average-time complexity for key lookups?",
                "options": {
                    "A": "List",
                    "B": "Dictionary (Hash Map)",
                    "C": "Tuple",
                    "D": "Linked List"
                },
                "correct_answer": "B",
                "explanation": "Python dictionaries use hash tables under the hood, enabling average O(1) constant time lookups and insertions."
            },
            {
                "id": 5,
                "question": "When deploying an AI microservice with FastAPI and Docker, why should API secrets (like GEMINI_API_KEY) never be committed to Git?",
                "options": {
                    "A": "Git cannot store alphanumeric strings",
                    "B": "It exposes confidential credentials to public leaks and unauthorized API billings",
                    "C": "Docker containers cannot run if files contain keys",
                    "D": "It slows down git commit speeds"
                },
                "correct_answer": "B",
                "explanation": "Hardcoding secrets in repositories causes catastrophic security vulnerabilities; environment variables or .env files excluded via .gitignore must be used."
            }
        ]

    return {
        "skill": skill,
        "difficulty": difficulty,
        "questions": questions
    }
