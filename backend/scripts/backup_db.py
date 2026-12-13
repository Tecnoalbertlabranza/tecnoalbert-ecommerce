#!/usr/bin/env python3
"""Create an atomic online SQLite backup safely while containers are running."""

from __future__ import annotations

import argparse
import sqlite3
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.config import load_settings


def create_sqlite_backup(db_path: Path, backup_dir: Path) -> Path:
    if not db_path.is_file():
        raise FileNotFoundError(f"No existe la base de datos: {db_path}")

    backup_dir.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")
    dest_path = backup_dir / f"laptops-{stamp}.db"

    with sqlite3.connect(str(db_path), timeout=15.0) as src:
        with sqlite3.connect(str(dest_path)) as dst:
            src.backup(dst)
    return dest_path


def main() -> int:
    settings = load_settings()
    parser = argparse.ArgumentParser(description="Respalda laptops.db de forma segura en caliente.")
    parser.add_argument(
        "--out-dir",
        default=str(settings.data_dir / "backups"),
        help="Carpeta destino del respaldo (por defecto: data/backups)",
    )
    args = parser.parse_args()

    out_file = create_sqlite_backup(settings.db_path, Path(args.out_dir))
    print(f"[OK] Respaldo creado: {out_file}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
