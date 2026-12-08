import socket
import subprocess
import sys
import time
import webbrowser
from pathlib import Path

APP_DIR = Path(__file__).resolve().parent
HOST = "127.0.0.1"
PORT = 8099
URL = f"http://{HOST}:{PORT}"


def is_port_open() -> bool:
    try:
        with socket.create_connection((HOST, PORT), timeout=0.4):
            return True
    except OSError:
        return False


def main():
    if not is_port_open():
        pythonw = Path(sys.executable).with_name("pythonw.exe")
        exe = str(pythonw if pythonw.exists() else sys.executable)
        creation_flags = getattr(subprocess, "CREATE_NO_WINDOW", 0) | getattr(subprocess, "DETACHED_PROCESS", 0)
        subprocess.Popen(
            [exe, str(APP_DIR / "server.py"), str(PORT)],
            cwd=str(APP_DIR),
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            stdin=subprocess.DEVNULL,
            creationflags=creation_flags,
        )
        for _ in range(30):
            if is_port_open():
                break
            time.sleep(0.1)

    webbrowser.open(URL)


if __name__ == "__main__":
    main()
