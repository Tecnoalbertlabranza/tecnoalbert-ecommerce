#!/usr/bin/env python3
"""CLI helper to publish an approved laptop folder from FotosSalidaLaptops."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import urllib.request
from app.config import load_settings
from app.ingest import publish_approved_folder


def main() -> int:
    parser = argparse.ArgumentParser(description="Publica una carpeta aprobada de FotosSalidaLaptops al backend.")
    parser.add_argument("folder", help="Nombre o ruta de la carpeta dentro de FotosSalidaLaptops")
    parser.add_argument(
        "--approved",
        action="store_true",
        help="Confirmar explícitamente la aprobación del dueño al ejecutar este comando",
    )
    args = parser.parse_args()

    settings = load_settings()
    candidate = Path(args.folder)
    folder_path = candidate if candidate.is_absolute() else (settings.fotos_salida_dir / args.folder)

    record = publish_approved_folder(
        folder_path=folder_path,
        db_path=settings.db_path,
        media_dir=settings.media_dir,
        require_approval_flag=not args.approved,
    )
    print(f"[OK] Publicada: {record['sku']} — {record['title']} (/laptops/{record['slug']})")

    if settings.vercel_revalidate_url and settings.revalidate_secret:
        req = urllib.request.Request(
            settings.vercel_revalidate_url,
            data=json.dumps({"slug": record["slug"]}).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "x-revalidate-secret": settings.revalidate_secret,
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=10) as resp:
                print(f"[OK] Vercel revalidado (HTTP {resp.status})")
        except Exception as exc:
            print(f"[AVISO] No se pudo revalidar Vercel automáticamente: {exc}")
    else:
        print("[INFO] VERCEL_REVALIDATE_URL / REVALIDATE_SECRET no configurados; omitiendo webhook.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
