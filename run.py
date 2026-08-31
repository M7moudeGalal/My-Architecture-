import subprocess
import sys
from pathlib import Path

def main():
    backend_dir = Path(__file__).resolve().parent / "backend"
    cmd = [
        sys.executable,
        "-m",
        "uvicorn",
        "app.main:app",
        "--app-dir",
        str(backend_dir),
        "--host",
        "0.0.0.0",
        "--port",
        "8000",
        "--reload",
    ]
    print(f"Starting Geno AI backend server with command: {' '.join(cmd)}")
    try:
        subprocess.run(cmd, check=True)
    except KeyboardInterrupt:
        print("\nBackend server stopped.")

if __name__ == "__main__":
    main()
