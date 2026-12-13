"""Ingestion and WebP optimization for approved laptop staging folders."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from PIL import Image, ImageOps

from .database import slugify, upsert_laptop, utc_now_iso

REQUIRED_FIELDS = ("brand", "model", "title", "price_clp", "cpu", "ram", "storage", "screen", "battery_health")
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


def validate_ficha_data(data: dict[str, Any]) -> list[str]:
    """Return a list of missing or invalid fields before publishing."""
    missing: list[str] = []
    for field in REQUIRED_FIELDS:
        val = data.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
    if "price_clp" in data and data["price_clp"] is not None:
        try:
            if int(data["price_clp"]) <= 0:
                missing.append("price_clp (> 0)")
        except (TypeError, ValueError):
            missing.append("price_clp (entero válido)")
    return missing


def optimize_to_webp(src_path: Path, dst_path: Path, max_width: int = 1400, quality: int = 84) -> None:
    """Resize preserving aspect ratio and save optimized WebP without EXIF metadata."""
    dst_path.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src_path) as img:
        oriented = ImageOps.exif_transpose(img)
        if oriented.mode not in ("RGB", "RGBA"):
            oriented = oriented.convert("RGB")
        if oriented.width > max_width:
            ratio = max_width / float(oriented.width)
            new_height = max(1, int(oriented.height * ratio))
            oriented = oriented.resize((max_width, new_height), Image.Resampling.LANCZOS)
        oriented.save(dst_path, format="WEBP", quality=quality, method=6)


def publish_approved_folder(
    folder_path: Path,
    db_path: Path,
    media_dir: Path,
    require_approval_flag: bool = True,
) -> dict[str, Any]:
    """Ingest an approved staging folder into SQLite and optimized media storage."""
    if not folder_path.is_dir():
        raise FileNotFoundError(f"No existe la carpeta: {folder_path}")

    ficha_file = folder_path / "ficha.json"
    if not ficha_file.is_file():
        raise FileNotFoundError(f"Falta ficha.json en {folder_path}")

    ficha = json.loads(ficha_file.read_text(encoding="utf-8"))
    if require_approval_flag and ficha.get("estado_flujo") not in {"aprobado", "publicado"}:
        raise PermissionError(
            "La publicación no está aprobada aún (estado_flujo debe ser 'aprobado'). "
            "No se permite publicar sin aprobación explícita del dueño."
        )

    missing = validate_ficha_data(ficha)
    if missing:
        raise ValueError(f"Faltan especificaciones obligatorias en ficha.json: {', '.join(missing)}")

    declared_images = ficha.get("images")
    if isinstance(declared_images, list) and declared_images:
        image_files = [folder_path / name for name in declared_images if (folder_path / name).is_file()]
    else:
        image_files = sorted(
            [p for p in folder_path.iterdir() if p.is_file() and p.suffix.lower() in IMAGE_EXTENSIONS]
        )
    if not image_files:
        raise ValueError(f"No se encontraron imágenes válidas en {folder_path}")

    slug = slugify(ficha.get("slug") or f"{ficha['brand']}-{ficha['model']}")
    target_media_dir = media_dir / slug
    target_media_dir.mkdir(parents=True, exist_ok=True)

    published_images: list[str] = []
    for idx, src_img in enumerate(image_files, start=1):
        clean_stem = slugify(src_img.stem)
        if len(clean_stem) > 3 and clean_stem[:2].isdigit() and clean_stem[2] == "-":
            clean_stem = clean_stem[3:]
        out_name = f"{idx:02d}-{clean_stem}.webp"
        optimize_to_webp(src_img, target_media_dir / out_name)
        published_images.append(out_name)

    payload = dict(ficha)
    payload["slug"] = slug
    payload["images"] = published_images
    payload["source_folder"] = folder_path.name

    record = upsert_laptop(db_path, payload)

    ficha["estado_flujo"] = "publicado"
    ficha["published_slug"] = record["slug"]
    ficha["published_sku"] = record["sku"]
    ficha["published_at"] = utc_now_iso()
    ficha_file.write_text(json.dumps(ficha, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    return record
