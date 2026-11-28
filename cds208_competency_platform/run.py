"""
One-click launcher for the CDS208 Competency Gap & Personalized Learning Platform.
"""

import sys
import subprocess
from pathlib import Path

def main():
    base_dir = Path(__file__).resolve().parent
    app_file = base_dir / "app.py"

    print("=" * 65)
    print("🎓 SAI UNIVERSITY - CDS208 FINAL PROJECT")
    print("AI-Powered Competency Gap & Personalized Learning Platform")
    print("=" * 65)
    print(f"Launching Streamlit Application from: {app_file}\n")

    cmd = [sys.executable, "-m", "streamlit", "run", str(app_file), "--server.port=8501", "--server.headless=false"]
    try:
        subprocess.run(cmd, check=True)
    except KeyboardInterrupt:
        print("\n[Application stopped by user]")

if __name__ == "__main__":
    main()
