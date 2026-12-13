"""Public read-only API & media server (Port 4000, behind Cloudflare Tunnel)."""

from __future__ import annotations

import hashlib
import time
from collections import defaultdict, deque
from threading import Lock

from fastapi import FastAPI, Header, HTTPException, Query, Request, Response
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import FileResponse, JSONResponse

from .config import load_settings
from .database import get_laptop_by_slug, init_db, list_laptops
from .security import resolve_safe_media_path, verify_internal_key

settings = load_settings()
if settings.require_api_key and (
    not settings.internal_api_key or settings.internal_api_key.startswith("cambia_esto")
):
    raise RuntimeError(
        "INTERNAL_API_KEY no configurado o usando valor de ejemplo. "
        "Genera una clave segura en .env antes de iniciar backend-public."
    )

init_db(settings.db_path)

app = FastAPI(
    title="Tecno Albert Laptops — Public Read-Only API",
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
)
app.add_middleware(GZipMiddleware, minimum_size=512)

# Defense-in-depth in-memory sliding window rate limiter (complementa a Cloudflare WAF)
_RATE_WINDOW_SEC = 10.0
_RATE_MAX_REQ = 120
_rate_buckets: dict[str, deque[float]] = defaultdict(deque)
_rate_lock = Lock()


def _is_rate_limited(client_key: str) -> bool:
    now = time.monotonic()
    cutoff = now - _RATE_WINDOW_SEC
    with _rate_lock:
        bucket = _rate_buckets[client_key]
        while bucket and bucket[0] < cutoff:
            bucket.popleft()
        if len(bucket) >= _RATE_MAX_REQ:
            return True
        bucket.append(now)
        if len(_rate_buckets) > 2048:
            stale = [k for k, v in _rate_buckets.items() if not v or v[-1] < cutoff]
            for k in stale:
                del _rate_buckets[k]
    return False


@app.middleware("http")
async def enforce_read_only_and_security_headers(request: Request, call_next):
    if request.method not in {"GET", "HEAD"}:
        return JSONResponse(status_code=405, content={"detail": "Method not allowed"})

    client_ip = request.headers.get("cf-connecting-ip") or (
        request.client.host if request.client else "unknown"
    )
    if _is_rate_limited(client_ip):
        return JSONResponse(
            status_code=429,
            content={"detail": "Too many requests"},
            headers={"Retry-After": "10"},
        )

    response: Response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    return response


def _check_api_key(x_internal_key: str | None) -> None:
    if not verify_internal_key(x_internal_key, settings.internal_api_key, settings.require_api_key):
        raise HTTPException(status_code=401, detail="Unauthorized")


def _attach_media_urls(laptop: dict) -> dict:
    item = dict(laptop)
    slug = item["slug"]
    item["image_urls"] = [f"/media/{slug}/{img}" for img in item.get("images", [])]
    return item


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/api/laptops")
def get_laptops(
    status: str | None = Query(default=None),
    category: str | None = Query(default=None),
    include_sold: bool = Query(default=True),
    x_internal_key: str | None = Header(default=None),
):
    _check_api_key(x_internal_key)
    try:
        items = list_laptops(
            settings.db_path,
            status=status,
            category=category,
            include_sold=include_sold,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return JSONResponse(
        content={"items": [_attach_media_urls(item) for item in items]},
        headers={"Cache-Control": "public, s-maxage=60, stale-while-revalidate=300"},
    )


@app.get("/api/laptops/{slug}")
def get_laptop_detail(
    slug: str,
    x_internal_key: str | None = Header(default=None),
):
    _check_api_key(x_internal_key)
    item = get_laptop_by_slug(settings.db_path, slug)
    if not item:
        raise HTTPException(status_code=404, detail="Laptop no encontrada")
    return JSONResponse(
        content=_attach_media_urls(item),
        headers={"Cache-Control": "public, s-maxage=60, stale-while-revalidate=300"},
    )


@app.get("/media/{slug}/{filename}")
def get_media_image(
    slug: str,
    filename: str,
    request: Request,
    x_internal_key: str | None = Header(default=None),
):
    _check_api_key(x_internal_key)
    file_path = resolve_safe_media_path(settings.media_dir, slug, filename)
    if not file_path or not file_path.is_file():
        raise HTTPException(status_code=404, detail="Imagen no encontrada")

    stat = file_path.stat()
    etag = f'"{hashlib.sha1(f"{slug}/{filename}:{stat.st_mtime_ns}:{stat.st_size}".encode()).hexdigest()[:16]}"'
    if request.headers.get("if-none-match") == etag:
        return Response(
            status_code=304,
            headers={
                "ETag": etag,
                "Cache-Control": "private, max-age=3600, s-maxage=86400",
            },
        )

    return FileResponse(
        path=file_path,
        media_type="image/webp",
        headers={
            "ETag": etag,
            "Cache-Control": "private, max-age=3600, s-maxage=86400",
        },
    )
