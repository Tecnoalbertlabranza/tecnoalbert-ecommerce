"""Centralized configuration loaded from environment variables."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Settings:
    data_dir: Path
    media_dir: Path
    db_path: Path
    fotos_entrada_dir: Path
    fotos_salida_dir: Path
    internal_api_key: str
    vercel_revalidate_url: str
    revalidate_secret: str
    require_api_key: bool


def _load_dotenv_if_present(env_path: Path) -> None:
    if not env_path.is_file():
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


def load_settings() -> Settings:
    base_dir = Path(__file__).resolve().parents[2]
    _load_dotenv_if_present(base_dir / ".env")
    data_dir = Path(os.getenv("DATA_DIR", str(base_dir / "data")))
    media_dir = Path(os.getenv("MEDIA_DIR", str(data_dir / "media")))
    db_path = Path(os.getenv("DB_PATH", str(data_dir / "laptops.db")))
    fotos_entrada_dir = Path(
        os.getenv(
            "FOTOS_ENTRADA_DIR",
            "/media/bastian/DiscoServidor/FotosVentaLaptops/FotosEntradaLaptops",
        )
    )
    fotos_salida_dir = Path(
        os.getenv(
            "FOTOS_SALIDA_DIR",
            "/media/bastian/DiscoServidor/FotosVentaLaptops/FotosSalidaLaptops",
        )
    )
    internal_api_key = os.getenv("INTERNAL_API_KEY", "").strip()
    vercel_revalidate_url = os.getenv("VERCEL_REVALIDATE_URL", "").strip()
    revalidate_secret = os.getenv("REVALIDATE_SECRET", "").strip()
    require_api_key = os.getenv("REQUIRE_API_KEY", "true").lower() in {"1", "true", "yes"}

    return Settings(
        data_dir=data_dir,
        media_dir=media_dir,
        db_path=db_path,
        fotos_entrada_dir=fotos_entrada_dir,
        fotos_salida_dir=fotos_salida_dir,
        internal_api_key=internal_api_key,
        vercel_revalidate_url=vercel_revalidate_url,
        revalidate_secret=revalidate_secret,
        require_api_key=require_api_key,
    )
