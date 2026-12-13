"""Security helpers: constant-time key verification and safe media path resolution."""

from __future__ import annotations

import hmac
import re
from pathlib import Path

SAFE_SEGMENT_RE = re.compile(r"^[a-zA-Z0-9][a-zA-Z0-9._-]{0,120}$")


def verify_internal_key(provided_key: str | None, expected_key: str, required: bool = True) -> bool:
    """Verify Server-to-Server API key in constant time without JWT overhead."""
    if not required:
        return True
    if not expected_key or not provided_key:
        return False
    return hmac.compare_digest(provided_key.strip(), expected_key)


def is_safe_segment(value: str) -> bool:
    """Reject directory traversal, slashes, or weird characters in slugs/filenames."""
    if not value or ".." in value:
        return False
    return bool(SAFE_SEGMENT_RE.match(value))


def resolve_safe_media_path(media_root: Path, slug: str, filename: str) -> Path | None:
    """Resolve an image path inside media_root safely, returning None if unsafe."""
    if not is_safe_segment(slug) or not is_safe_segment(filename):
        return None
    root_resolved = media_root.resolve()
    target = (root_resolved / slug / filename).resolve()
    try:
        target.relative_to(root_resolved)
    except ValueError:
        return None
    return target
