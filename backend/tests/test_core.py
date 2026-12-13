"""Unit & integration tests for database, security checks, and ingestion workflow."""

from __future__ import annotations

import json
import sys
import tempfile
import unittest
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.database import (
    delete_laptop,
    get_laptop_by_slug,
    init_db,
    list_laptops,
    update_laptop_fields,
    upsert_laptop,
)
from app.ingest import publish_approved_folder, validate_ficha_data
from app.security import resolve_safe_media_path, verify_internal_key
from scripts.backup_db import create_sqlite_backup


class CoreBackendTests(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.db_path = self.root / "laptops.db"
        self.media_dir = self.root / "media"
        init_db(self.db_path)

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def test_verify_internal_key_constant_time(self) -> None:
        self.assertTrue(verify_internal_key("secreto-123", "secreto-123", required=True))
        self.assertFalse(verify_internal_key("otro", "secreto-123", required=True))
        self.assertFalse(verify_internal_key(None, "secreto-123", required=True))
        self.assertFalse(verify_internal_key("cualquiera", "", required=True))
        self.assertTrue(verify_internal_key(None, "", required=False))

    def test_resolve_safe_media_path_blocks_traversal(self) -> None:
        self.media_dir.mkdir(parents=True, exist_ok=True)
        ok_path = resolve_safe_media_path(self.media_dir, "thinkpad-t14", "01-front.webp")
        self.assertIsNotNone(ok_path)
        self.assertIsNone(resolve_safe_media_path(self.media_dir, "../etc", "passwd"))
        self.assertIsNone(resolve_safe_media_path(self.media_dir, "thinkpad", "../../secret.txt"))
        self.assertIsNone(resolve_safe_media_path(self.media_dir, "bad/slug", "img.webp"))

    def test_crud_and_status_update(self) -> None:
        created = upsert_laptop(
            self.db_path,
            {
                "brand": "Lenovo",
                "model": "ThinkPad T14 Gen 2",
                "title": "Lenovo ThinkPad T14 Gen 2",
                "price_clp": 449990,
                "cpu": "Intel Core i5-1145G7",
                "ram": "16 GB DDR4",
                "storage": "512 GB SSD NVMe",
                "screen": "14 FHD IPS",
                "battery_health": "94%",
                "category": "programacion",
                "images": ["01.webp"],
            },
        )
        self.assertEqual(created["sku"], "TA-001")
        self.assertEqual(created["status"], "disponible")

        updated = update_laptop_fields(
            self.db_path,
            created["id"],
            {"status": "vendida", "price_clp": 439990},
        )
        assert updated is not None
        self.assertEqual(updated["status"], "vendida")
        self.assertEqual(updated["price_clp"], 439990)

        only_active = list_laptops(self.db_path, include_sold=False)
        self.assertEqual(len(only_active), 0)

        all_items = list_laptops(self.db_path, include_sold=True)
        self.assertEqual(len(all_items), 1)

        self.assertTrue(delete_laptop(self.db_path, created["id"]))
        self.assertIsNone(get_laptop_by_slug(self.db_path, created["slug"]))

    def test_approval_gate_and_missing_specs_validation(self) -> None:
        staging = self.root / "2026-12-01_dell-5430_01"
        staging.mkdir(parents=True)
        img = Image.new("RGB", (1800, 1200), color=(42, 59, 71))
        img.save(staging / "01_portada.png")

        incomplete = {"brand": "Dell", "model": "Latitude 5430"}
        missing = validate_ficha_data(incomplete)
        self.assertIn("ram", missing)
        self.assertIn("price_clp", missing)

        ficha = {
            "brand": "Dell",
            "model": "Latitude 5430",
            "title": "Dell Latitude 5430 — Core i7 12ª Gen",
            "price_clp": 529990,
            "cpu": "Intel Core i7-1265U",
            "ram": "16 GB DDR4",
            "storage": "512 GB SSD NVMe",
            "screen": "14 FHD IPS",
            "battery_health": "96%",
            "category": "ultrabook_ejecutiva",
            "estado_flujo": "pendiente_aprobacion",
        }
        (staging / "ficha.json").write_text(json.dumps(ficha), encoding="utf-8")

        # Debe bloquearse si no está aprobado
        with self.assertRaises(PermissionError):
            publish_approved_folder(staging, self.db_path, self.media_dir, require_approval_flag=True)

        # Una vez aprobado por el dueño, procesa a WebP redimensionado y guarda en SQLite
        ficha["estado_flujo"] = "aprobado"
        (staging / "ficha.json").write_text(json.dumps(ficha), encoding="utf-8")

        record = publish_approved_folder(staging, self.db_path, self.media_dir, require_approval_flag=True)
        self.assertEqual(record["slug"], "dell-latitude-5430")
        self.assertEqual(len(record["images"]), 1)
        out_webp = self.media_dir / record["slug"] / record["images"][0]
        self.assertTrue(out_webp.is_file())
        with Image.open(out_webp) as saved:
            self.assertEqual(saved.format, "WEBP")
            self.assertEqual(saved.width, 1400)

    def test_online_sqlite_backup(self) -> None:
        upsert_laptop(
            self.db_path,
            {
                "brand": "HP",
                "model": "EliteBook 840 G8",
                "title": "HP EliteBook 840 G8",
                "price_clp": 399990,
                "cpu": "Intel Core i5-1135G7",
                "ram": "16 GB DDR4",
                "storage": "512 GB SSD NVMe",
                "screen": "14 FHD IPS",
                "battery_health": "95%",
                "category": "ultrabook_ejecutiva",
                "images": ["01.webp"],
            },
        )
        backup_file = create_sqlite_backup(self.db_path, self.root / "backups")
        self.assertTrue(backup_file.is_file())
        restored = list_laptops(backup_file, include_sold=True)
        self.assertEqual(len(restored), 1)
        self.assertEqual(restored[0]["model"], "EliteBook 840 G8")


if __name__ == "__main__":
    unittest.main()
