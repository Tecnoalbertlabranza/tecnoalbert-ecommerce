"""Private Admin Panel & Write API (Port 4001, bound exclusively to Tailscale / localhost)."""

from __future__ import annotations

import json
from datetime import datetime
from pathlib import Path
from typing import Any

import httpx
from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel, Field

from .config import load_settings
from .database import (
    VALID_CATEGORIES,
    VALID_STATUSES,
    delete_laptop,
    get_laptop_by_id,
    init_db,
    list_laptops,
    slugify,
    update_laptop_fields,
)
from .ingest import IMAGE_EXTENSIONS, publish_approved_folder
from .security import resolve_safe_media_path

settings = load_settings()
init_db(settings.db_path)

templates = Jinja2Templates(directory=str(Path(__file__).resolve().parent / "templates"))
app = FastAPI(title="Tecno Albert — Panel Admin Privado (Tailscale)")


class LaptopPatch(BaseModel):
    status: str | None = None
    price_clp: int | None = Field(default=None, gt=0)
    reference_price_clp: int | None = Field(default=None, gt=0)
    featured: bool | None = None
    title: str | None = None
    subtitle: str | None = None
    description: str | None = None
    warranty_months: int | None = Field(default=None, ge=0, le=36)


class PublishFolderRequest(BaseModel):
    folder_name: str
    force_approved: bool = False


async def trigger_vercel_revalidate(slug: str | None = None) -> dict[str, Any]:
    if not settings.vercel_revalidate_url or not settings.revalidate_secret:
        return {"triggered": False, "reason": "VERCEL_REVALIDATE_URL o REVALIDATE_SECRET no configurados"}
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(
                settings.vercel_revalidate_url,
                headers={"x-revalidate-secret": settings.revalidate_secret},
                json={"slug": slug},
            )
        return {"triggered": resp.is_success, "status_code": resp.status_code, "body": resp.text[:300]}
    except Exception as exc:
        return {"triggered": False, "reason": str(exc)}


def _scan_staging_folders() -> list[dict[str, Any]]:
    root = settings.fotos_salida_dir
    if not root.is_dir():
        return []
    folders: list[dict[str, Any]] = []
    for sub in sorted(root.iterdir()):
        if not sub.is_dir():
            continue
        ficha_path = sub / "ficha.json"
        meta: dict[str, Any] = {"folder_name": sub.name, "has_ficha": ficha_path.is_file()}
        if ficha_path.is_file():
            try:
                data = json.loads(ficha_path.read_text(encoding="utf-8"))
                meta["title"] = data.get("title", sub.name)
                meta["price_clp"] = data.get("price_clp")
                meta["estado_flujo"] = data.get("estado_flujo", "pendiente_aprobacion")
                meta["published_slug"] = data.get("published_slug")
            except Exception:
                meta["estado_flujo"] = "json_invalido"
        folders.append(meta)
    return folders


@app.get("/", response_class=HTMLResponse)
def admin_dashboard(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="admin.html",
        context={
            "statuses": sorted(VALID_STATUSES),
            "categories": sorted(VALID_CATEGORIES),
            "vercel_configured": bool(settings.vercel_revalidate_url and settings.revalidate_secret),
        },
    )


@app.get("/admin/api/system-status")
def admin_system_status():
    media_bytes = 0
    if settings.media_dir.is_dir():
        for file in settings.media_dir.rglob("*"):
            if file.is_file():
                media_bytes += file.stat().st_size
    key_ok = bool(settings.internal_api_key and not settings.internal_api_key.startswith("cambia_esto"))
    vercel_ok = bool(settings.vercel_revalidate_url and settings.revalidate_secret)
    return {
        "ok": True,
        "media_mb": round(media_bytes / (1024 * 1024), 2),
        "internal_key_configured": key_ok,
        "vercel_revalidate_configured": vercel_ok,
        "staging_dir_mounted": settings.fotos_salida_dir.is_dir(),
    }


def _scan_entrada_folders() -> list[dict[str, Any]]:
    root = settings.fotos_entrada_dir
    if not root.is_dir():
        return []
    folders: list[dict[str, Any]] = []
    for sub in sorted(root.iterdir()):
        if not sub.is_dir():
            continue
        imgs = [p for p in sub.iterdir() if p.is_file() and p.suffix.lower() in IMAGE_EXTENSIONS]
        folders.append(
            {
                "folder_name": sub.name,
                "photo_count": len(imgs),
                "has_datos": (sub / "datos.txt").is_file(),
            }
        )
    return folders


@app.get("/admin/api/laptops")
def admin_list_laptops():
    items = list_laptops(settings.db_path, include_sold=True)
    for item in items:
        item["image_urls"] = [f"/admin/media/{item['slug']}/{img}" for img in item.get("images", [])]
    return {
        "items": items,
        "entrada": _scan_entrada_folders(),
        "staging": _scan_staging_folders(),
    }


@app.post("/admin/api/upload-entrada")
async def admin_upload_entrada(
    folder_label: str = Form(...),
    price_clp: str = Form(default=""),
    notes: str = Form(default=""),
    files: list[UploadFile] = File(...),
):
    if not files:
        raise HTTPException(status_code=400, detail="Debes adjuntar al menos una foto.")

    date_prefix = datetime.now().strftime("%Y-%m-%d")
    folder_slug = f"{date_prefix}_{slugify(folder_label)}"
    target_dir = (settings.fotos_entrada_dir / folder_slug).resolve()
    try:
        target_dir.relative_to(settings.fotos_entrada_dir.resolve())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Nombre de carpeta inválido") from exc

    target_dir.mkdir(parents=True, exist_ok=True)
    saved_files: list[str] = []
    for idx, up in enumerate(files, start=1):
        suffix = Path(up.filename or "foto.jpg").suffix.lower()
        if suffix not in IMAGE_EXTENSIONS:
            continue
        safe_name = f"{idx:02d}-{slugify(Path(up.filename or 'foto').stem)}{suffix}"
        content = await up.read()
        if content:
            (target_dir / safe_name).write_bytes(content)
            saved_files.append(safe_name)

    if not saved_files:
        raise HTTPException(status_code=400, detail="Ningún archivo válido (.jpg, .png, .webp).")

    if price_clp.strip() or notes.strip():
        datos_lines = [
            f"Equipo: {folder_label.strip()}",
            f"Precio CLP: {price_clp.strip() or 'Por definir'}",
            f"Notas: {notes.strip()}",
        ]
        (target_dir / "datos.txt").write_text("\n".join(datos_lines) + "\n", encoding="utf-8")

    return {
        "ok": True,
        "folder_name": folder_slug,
        "saved_count": len(saved_files),
        "path": str(target_dir),
    }


@app.patch("/admin/api/laptops/{laptop_id}")
async def admin_patch_laptop(laptop_id: int, body: LaptopPatch):
    updates = body.model_dump(exclude_none=True)
    try:
        updated = update_laptop_fields(settings.db_path, laptop_id, updates)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    if not updated:
        raise HTTPException(status_code=404, detail="Laptop no encontrada")
    reval = await trigger_vercel_revalidate(updated["slug"])
    return {"item": updated, "vercel_revalidate": reval}


@app.delete("/admin/api/laptops/{laptop_id}")
async def admin_delete_laptop(laptop_id: int):
    existing = get_laptop_by_id(settings.db_path, laptop_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Laptop no encontrada")
    delete_laptop(settings.db_path, laptop_id)
    reval = await trigger_vercel_revalidate(existing["slug"])
    return {"deleted": True, "vercel_revalidate": reval}


@app.post("/admin/api/publish-folder")
async def admin_publish_folder(body: PublishFolderRequest):
    folder = (settings.fotos_salida_dir / body.folder_name).resolve()
    try:
        folder.relative_to(settings.fotos_salida_dir.resolve())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Ruta de carpeta inválida") from exc

    try:
        record = publish_approved_folder(
            folder_path=folder,
            db_path=settings.db_path,
            media_dir=settings.media_dir,
            require_approval_flag=not body.force_approved,
        )
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc)) from exc
    except (FileNotFoundError, ValueError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    reval = await trigger_vercel_revalidate(record["slug"])
    return {"item": record, "vercel_revalidate": reval}


@app.post("/admin/api/revalidate")
async def admin_force_revalidate():
    reval = await trigger_vercel_revalidate(None)
    return {"vercel_revalidate": reval}


@app.get("/admin/media/{slug}/{filename}")
def admin_media(slug: str, filename: str):
    file_path = resolve_safe_media_path(settings.media_dir, slug, filename)
    if not file_path or not file_path.is_file():
        raise HTTPException(status_code=404, detail="Imagen no encontrada")
    return FileResponse(path=file_path, media_type="image/webp")
