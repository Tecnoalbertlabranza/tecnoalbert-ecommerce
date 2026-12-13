"""SQLite WAL database layer for laptop catalog management."""

from __future__ import annotations

import json
import re
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

VALID_STATUSES = {"disponible", "reservada", "vendida"}
VALID_CATEGORIES = {
    "oficina_estudio",
    "diseno_ingenieria",
    "programacion",
    "gamer_pro",
    "ultrabook_ejecutiva",
}

DEFAULT_CHECKLIST = [
    "100% piezas originales (sin reparaciones previas)",
    "Mantención preventiva y limpieza térmica interna",
    "Testeo completo de pantalla, teclado, puertos y SSD",
    "Batería verificada y cargador original incluido",
    "Garantía directa de servicio técnico Tecno Albert Labranza",
]


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def slugify(text: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9]+", "-", text.lower()).strip("-")
    return cleaned or "laptop"


def get_connection(db_path: Path) -> sqlite3.Connection:
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(db_path), timeout=15.0)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA foreign_keys=ON;")
    return conn


def init_db(db_path: Path) -> None:
    with get_connection(db_path) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS laptops (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                sku TEXT NOT NULL UNIQUE,
                slug TEXT NOT NULL UNIQUE,
                brand TEXT NOT NULL,
                model TEXT NOT NULL,
                title TEXT NOT NULL,
                subtitle TEXT NOT NULL DEFAULT '',
                category TEXT NOT NULL DEFAULT 'oficina_estudio',
                status TEXT NOT NULL DEFAULT 'disponible',
                price_clp INTEGER NOT NULL,
                reference_price_clp INTEGER,
                condition_grade TEXT NOT NULL DEFAULT 'Seminueva Grado A+ (Como Nueva)',
                origin_label TEXT NOT NULL DEFAULT 'Importada — Lote Corporativo Seleccionado',
                cpu TEXT NOT NULL,
                ram TEXT NOT NULL,
                storage TEXT NOT NULL,
                screen TEXT NOT NULL,
                graphics TEXT NOT NULL DEFAULT 'Integrada',
                battery_health TEXT NOT NULL,
                keyboard_layout TEXT NOT NULL DEFAULT 'Español',
                ports TEXT NOT NULL DEFAULT '',
                weight TEXT NOT NULL DEFAULT '',
                charger_included INTEGER NOT NULL DEFAULT 1,
                original_parts INTEGER NOT NULL DEFAULT 1,
                maintenance_done INTEGER NOT NULL DEFAULT 1,
                warranty_months INTEGER NOT NULL DEFAULT 3,
                description TEXT NOT NULL DEFAULT '',
                highlights_json TEXT NOT NULL DEFAULT '[]',
                checklist_json TEXT NOT NULL DEFAULT '[]',
                images_json TEXT NOT NULL DEFAULT '[]',
                featured INTEGER NOT NULL DEFAULT 0,
                source_folder TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
            """
        )
        conn.execute("CREATE INDEX IF NOT EXISTS idx_laptops_status ON laptops(status);")
        conn.execute("CREATE INDEX IF NOT EXISTS idx_laptops_category ON laptops(category);")
        conn.commit()


def _row_to_dict(row: sqlite3.Row) -> dict[str, Any]:
    data = dict(row)
    data["charger_included"] = bool(data["charger_included"])
    data["original_parts"] = bool(data["original_parts"])
    data["maintenance_done"] = bool(data["maintenance_done"])
    data["featured"] = bool(data["featured"])
    data["highlights"] = json.loads(data.pop("highlights_json") or "[]")
    data["checklist"] = json.loads(data.pop("checklist_json") or "[]")
    data["images"] = json.loads(data.pop("images_json") or "[]")
    return data


def list_laptops(
    db_path: Path,
    status: str | None = None,
    category: str | None = None,
    include_sold: bool = True,
) -> list[dict[str, Any]]:
    init_db(db_path)
    clauses: list[str] = []
    params: list[Any] = []

    if status:
        if status not in VALID_STATUSES:
            raise ValueError(f"Estado inválido: {status}")
        clauses.append("status = ?")
        params.append(status)
    elif not include_sold:
        clauses.append("status != 'vendida'")

    if category:
        if category not in VALID_CATEGORIES:
            raise ValueError(f"Categoría inválida: {category}")
        clauses.append("category = ?")
        params.append(category)

    where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    query = f"""
        SELECT * FROM laptops
        {where_sql}
        ORDER BY
            CASE status WHEN 'disponible' THEN 0 WHEN 'reservada' THEN 1 ELSE 2 END,
            featured DESC,
            created_at DESC,
            id DESC
    """
    with get_connection(db_path) as conn:
        rows = conn.execute(query, params).fetchall()
    return [_row_to_dict(r) for r in rows]


def get_laptop_by_slug(db_path: Path, slug: str) -> dict[str, Any] | None:
    init_db(db_path)
    with get_connection(db_path) as conn:
        row = conn.execute("SELECT * FROM laptops WHERE slug = ?", (slug,)).fetchone()
    return _row_to_dict(row) if row else None


def get_laptop_by_id(db_path: Path, laptop_id: int) -> dict[str, Any] | None:
    init_db(db_path)
    with get_connection(db_path) as conn:
        row = conn.execute("SELECT * FROM laptops WHERE id = ?", (laptop_id,)).fetchone()
    return _row_to_dict(row) if row else None


def next_sku(db_path: Path) -> str:
    init_db(db_path)
    with get_connection(db_path) as conn:
        row = conn.execute("SELECT COALESCE(MAX(id), 0) + 1 AS next_id FROM laptops").fetchone()
    return f"TA-{int(row['next_id']):03d}"


def upsert_laptop(db_path: Path, payload: dict[str, Any]) -> dict[str, Any]:
    init_db(db_path)
    status = payload.get("status", "disponible")
    category = payload.get("category", "oficina_estudio")
    if status not in VALID_STATUSES:
        raise ValueError(f"Estado inválido: {status}")
    if category not in VALID_CATEGORIES:
        raise ValueError(f"Categoría inválida: {category}")

    price_clp = int(payload["price_clp"])
    if price_clp <= 0:
        raise ValueError("price_clp debe ser mayor a 0")

    slug = slugify(payload.get("slug") or f"{payload['brand']}-{payload['model']}")
    sku = (payload.get("sku") or next_sku(db_path)).strip().upper()
    now = utc_now_iso()

    highlights = payload.get("highlights") or []
    checklist = payload.get("checklist") or DEFAULT_CHECKLIST
    images = payload.get("images") or []

    existing = get_laptop_by_slug(db_path, slug)
    with get_connection(db_path) as conn:
        if existing:
            conn.execute(
                """
                UPDATE laptops SET
                    sku = ?, brand = ?, model = ?, title = ?, subtitle = ?,
                    category = ?, status = ?, price_clp = ?, reference_price_clp = ?,
                    condition_grade = ?, origin_label = ?, cpu = ?, ram = ?, storage = ?,
                    screen = ?, graphics = ?, battery_health = ?, keyboard_layout = ?,
                    ports = ?, weight = ?, charger_included = ?, original_parts = ?,
                    maintenance_done = ?, warranty_months = ?, description = ?,
                    highlights_json = ?, checklist_json = ?, images_json = ?,
                    featured = ?, source_folder = ?, updated_at = ?
                WHERE slug = ?
                """,
                (
                    existing["sku"],
                    payload["brand"].strip(),
                    payload["model"].strip(),
                    payload["title"].strip(),
                    payload.get("subtitle", "").strip(),
                    category,
                    status,
                    price_clp,
                    payload.get("reference_price_clp"),
                    payload.get("condition_grade", "Seminueva Grado A+ (Como Nueva)"),
                    payload.get("origin_label", "Importada — Lote Corporativo Seleccionado"),
                    payload["cpu"].strip(),
                    payload["ram"].strip(),
                    payload["storage"].strip(),
                    payload["screen"].strip(),
                    payload.get("graphics", "Integrada").strip(),
                    payload["battery_health"].strip(),
                    payload.get("keyboard_layout", "Español").strip(),
                    payload.get("ports", "").strip(),
                    payload.get("weight", "").strip(),
                    1 if payload.get("charger_included", True) else 0,
                    1 if payload.get("original_parts", True) else 0,
                    1 if payload.get("maintenance_done", True) else 0,
                    int(payload.get("warranty_months", 3)),
                    payload.get("description", "").strip(),
                    json.dumps(highlights, ensure_ascii=False),
                    json.dumps(checklist, ensure_ascii=False),
                    json.dumps(images, ensure_ascii=False),
                    1 if payload.get("featured", False) else 0,
                    payload.get("source_folder", "").strip(),
                    now,
                    slug,
                ),
            )
        else:
            conn.execute(
                """
                INSERT INTO laptops (
                    sku, slug, brand, model, title, subtitle, category, status,
                    price_clp, reference_price_clp, condition_grade, origin_label,
                    cpu, ram, storage, screen, graphics, battery_health,
                    keyboard_layout, ports, weight, charger_included, original_parts,
                    maintenance_done, warranty_months, description, highlights_json,
                    checklist_json, images_json, featured, source_folder,
                    created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    sku,
                    slug,
                    payload["brand"].strip(),
                    payload["model"].strip(),
                    payload["title"].strip(),
                    payload.get("subtitle", "").strip(),
                    category,
                    status,
                    price_clp,
                    payload.get("reference_price_clp"),
                    payload.get("condition_grade", "Seminueva Grado A+ (Como Nueva)"),
                    payload.get("origin_label", "Importada — Lote Corporativo Seleccionado"),
                    payload["cpu"].strip(),
                    payload["ram"].strip(),
                    payload["storage"].strip(),
                    payload["screen"].strip(),
                    payload.get("graphics", "Integrada").strip(),
                    payload["battery_health"].strip(),
                    payload.get("keyboard_layout", "Español").strip(),
                    payload.get("ports", "").strip(),
                    payload.get("weight", "").strip(),
                    1 if payload.get("charger_included", True) else 0,
                    1 if payload.get("original_parts", True) else 0,
                    1 if payload.get("maintenance_done", True) else 0,
                    int(payload.get("warranty_months", 3)),
                    payload.get("description", "").strip(),
                    json.dumps(highlights, ensure_ascii=False),
                    json.dumps(checklist, ensure_ascii=False),
                    json.dumps(images, ensure_ascii=False),
                    1 if payload.get("featured", False) else 0,
                    payload.get("source_folder", "").strip(),
                    now,
                    now,
                ),
            )
        conn.commit()
    result = get_laptop_by_slug(db_path, slug)
    assert result is not None
    return result


def update_laptop_fields(db_path: Path, laptop_id: int, updates: dict[str, Any]) -> dict[str, Any] | None:
    existing = get_laptop_by_id(db_path, laptop_id)
    if not existing:
        return None

    allowed_fields = {
        "status",
        "price_clp",
        "reference_price_clp",
        "featured",
        "title",
        "subtitle",
        "description",
        "warranty_months",
    }
    assignments: list[str] = []
    params: list[Any] = []

    for key, value in updates.items():
        if key not in allowed_fields:
            continue
        if key == "status":
            if value not in VALID_STATUSES:
                raise ValueError(f"Estado inválido: {value}")
        if key == "price_clp":
            value = int(value)
            if value <= 0:
                raise ValueError("price_clp debe ser mayor a 0")
        if key == "featured":
            value = 1 if bool(value) else 0
        assignments.append(f"{key} = ?")
        params.append(value)

    if not assignments:
        return existing

    assignments.append("updated_at = ?")
    params.append(utc_now_iso())
    params.append(laptop_id)

    with get_connection(db_path) as conn:
        conn.execute(f"UPDATE laptops SET {', '.join(assignments)} WHERE id = ?", params)
        conn.commit()
    return get_laptop_by_id(db_path, laptop_id)


def delete_laptop(db_path: Path, laptop_id: int) -> bool:
    init_db(db_path)
    with get_connection(db_path) as conn:
        cursor = conn.execute("DELETE FROM laptops WHERE id = ?", (laptop_id,))
        conn.commit()
    return cursor.rowcount > 0
