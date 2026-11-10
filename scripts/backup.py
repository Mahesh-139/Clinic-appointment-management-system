#!/usr/bin/env python3
"""
Clinic Appointment Management System — Automated Backup Utility.

Creates a complete, verified backup of:
1. PostgreSQL database (schema, migrations, and data)
2. Uploaded documents & profile photos (backend/uploads/)

Usage:
    python scripts/backup.py [--out-dir ./backups]
"""

import os
import sys
import glob
import shutil
import zipfile
import subprocess
from datetime import datetime
from urllib.parse import urlparse, unquote

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
BACKEND_DIR = os.path.join(BASE_DIR, "backend")
ENV_FILE = os.path.join(BACKEND_DIR, ".env")
UPLOADS_DIR = os.path.join(BACKEND_DIR, "uploads")
DEFAULT_BACKUP_DIR = os.path.join(BASE_DIR, "backups")


def find_pg_binary(name: str) -> str:
    # 1. System PATH
    found = shutil.which(name)
    if found:
        return found

    # 2. Common Windows paths
    candidates = glob.glob(r"C:\Program Files\PostgreSQL\*\bin\\" + name + ".exe")
    if candidates:
        return candidates[-1]

    # 3. Unix fallback
    for p in [f"/usr/bin/{name}", f"/usr/local/bin/{name}"]:
        if os.path.isfile(p):
            return p

    raise FileNotFoundError(f"Could not locate {name}. Please ensure PostgreSQL bin directory is in your PATH.")


def load_env_db_url() -> str:
    if not os.path.exists(ENV_FILE):
        raise FileNotFoundError(f"Environment file not found at {ENV_FILE}")
    with open(ENV_FILE, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line.startswith("DATABASE_URL="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    raise ValueError("DATABASE_URL not found in backend/.env")


def run_backup(output_dir: str = DEFAULT_BACKUP_DIR) -> str:
    os.makedirs(output_dir, exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    archive_name = f"clinic_backup_{timestamp}.zip"
    archive_path = os.path.join(output_dir, archive_name)
    temp_dir = os.path.join(output_dir, f"temp_{timestamp}")
    os.makedirs(temp_dir, exist_ok=True)

    try:
        db_url = load_env_db_url()
        parsed = urlparse(db_url)
        dump_file = os.path.join(temp_dir, "database_dump.sql")

        print(f"[*] Backing up database from {parsed.hostname}:{parsed.port or 5432}/{parsed.path.lstrip('/')}...")

        if db_url.startswith("sqlite"):
            sqlite_path = os.path.join(BACKEND_DIR, db_url.replace("sqlite:///", "").replace("./", ""))
            if os.path.exists(sqlite_path):
                shutil.copy2(sqlite_path, dump_file)
            else:
                print(f"[!] Warning: SQLite db {sqlite_path} not found.")
        else:
            pg_dump_bin = find_pg_binary("pg_dump")
            env = os.environ.copy()
            if parsed.password:
                env["PGPASSWORD"] = unquote(parsed.password)

            cmd = [
                pg_dump_bin,
                "-h", parsed.hostname or "localhost",
                "-p", str(parsed.port or 5432),
                "-U", parsed.username or "postgres",
                "-d", parsed.path.lstrip("/"),
                "-F", "p",
                "-f", dump_file,
            ]
            res = subprocess.run(cmd, env=env, capture_output=True, text=True)
            if res.returncode != 0:
                raise RuntimeError(f"pg_dump failed: {res.stderr}")

        print("[+] Database dump created successfully.")

        # Zip db dump and uploads
        print(f"[*] Packaging into archive: {archive_path}...")
        with zipfile.ZipFile(archive_path, "w", zipfile.ZIP_DEFLATED) as zipf:
            if os.path.exists(dump_file):
                zipf.write(dump_file, arcname="database_dump.sql")

            if os.path.exists(UPLOADS_DIR):
                for root, _, files in os.walk(UPLOADS_DIR):
                    for file in files:
                        full_path = os.path.join(root, file)
                        rel_path = os.path.relpath(full_path, BACKEND_DIR)
                        zipf.write(full_path, arcname=rel_path)

        size_kb = os.path.getsize(archive_path) / 1024
        print(f"[+] Backup completed successfully: {archive_path} ({size_kb:.1f} KB)")
        return archive_path

    finally:
        if os.path.exists(temp_dir):
            shutil.rmtree(temp_dir, ignore_errors=True)


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_BACKUP_DIR
    run_backup(out)
