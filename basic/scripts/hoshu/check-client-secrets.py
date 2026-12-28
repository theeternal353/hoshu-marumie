from __future__ import annotations

import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WEBAPP = ROOT / "webapp"
STATIC = WEBAPP / "out"
BLOCKED_NAMES = re.compile(r"(SERVICE_ROLE|DATABASE_URL|DIRECT_URL|DB_PASSWORD|DATABASE_PASSWORD)", re.I)
URL_PATTERN = re.compile(rb"postgres(?:ql)?://[^\s\"'<>]+", re.I)


def parse_env_file(path: Path) -> dict[str, str]:
    entries: dict[str, str] = {}
    for line in path.read_text(encoding="utf-8", errors="ignore").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        name, value = line.split("=", 1)
        name = name.removeprefix("export ").strip()
        value = value.strip().strip("'\"")
        if value and not value.startswith("${"):
            entries[name] = value
    return entries


def main() -> None:
    env_values: dict[str, str] = {}
    for path in WEBAPP.glob(".env*"):
        if path.is_file():
            env_values.update(parse_env_file(path))
    env_values.update(os.environ)

    public_blocked = [name for name in env_values if name.startswith("NEXT_PUBLIC_") and BLOCKED_NAMES.search(name)]
    if public_blocked:
        raise SystemExit("FAIL: a blocked server-only key/connection variable uses a NEXT_PUBLIC_ name")

    if not STATIC.is_dir():
        raise SystemExit("FAIL: webapp/out is missing; build the static site before scanning")
    secret_values = {
        value.encode("utf-8")
        for name, value in env_values.items()
        if BLOCKED_NAMES.search(name) and len(value) >= 8
    }
    files_scanned = 0
    for path in STATIC.rglob("*"):
        if not path.is_file():
            continue
        files_scanned += 1
        content = path.read_bytes()
        if URL_PATTERN.search(content):
            raise SystemExit(f"FAIL: a PostgreSQL connection URL is present in {path.relative_to(WEBAPP)}")
        if any(secret in content for secret in secret_values):
            raise SystemExit(f"FAIL: a server-only secret value is present in {path.relative_to(WEBAPP)}")

    print(f"OK: scanned {files_scanned} static output files; no DB URLs, service-role values, or server-only credentials found.")


if __name__ == "__main__":
    main()
