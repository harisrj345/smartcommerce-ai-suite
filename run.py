import subprocess
import sys
import os
import time

def main():
    # Prepare environment variables, making sure node is in PATH for Vite
    env = os.environ.copy()
    node_path = "C:\\Program Files\\nodejs"
    if os.path.exists(node_path) and node_path not in env.get("PATH", ""):
        env["PATH"] = node_path + ";" + env.get("PATH", "")

    print("====================================================")
    print("Starting SmartCommerce AI Suite...")
    print("Backend:  http://127.0.0.1:8000")
    print("Frontend: http://127.0.0.1:3000")
    print("Press Ctrl+C to terminate both servers")
    print("====================================================")

    # 1. Start Backend FastAPI Server
    backend_cmd = [
        sys.executable, "-m", 
        "uvicorn", "backend.main:app", 
        "--host", "127.0.0.1", 
        "--port", "8000"
    ]
    backend_proc = subprocess.Popen(backend_cmd, env=env)

    # Give backend a moment to bind to the port
    time.sleep(1)

    # 2. Start Frontend Vite Server
    frontend_proc = subprocess.Popen("npm run dev", shell=True, cwd="frontend", env=env)

    try:
        while True:
            # Check if either process died, and exit if so
            if backend_proc.poll() is not None:
                print("Backend server terminated unexpectedly.")
                break
            if frontend_proc.poll() is not None:
                print("Frontend server terminated unexpectedly.")
                break
            time.sleep(1)
    except KeyboardInterrupt:
        pass
    finally:
        print("\nShutting down SmartCommerce AI Suite...")
        backend_proc.terminate()
        frontend_proc.terminate()
        try:
            backend_proc.wait(timeout=2)
            frontend_proc.wait(timeout=2)
        except subprocess.TimeoutExpired:
            backend_proc.kill()
            frontend_proc.kill()
        print("Goodbye!")

if __name__ == "__main__":
    main()
