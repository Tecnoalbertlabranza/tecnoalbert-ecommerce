#!/usr/bin/env python3
"""Generate Chilean Spanish neural voiceover (MP3) + word-level captions JSON for Remotion."""

from __future__ import annotations

import asyncio
import json
import subprocess
import sys
from pathlib import Path

import edge_tts

DEFAULT_TEXT = (
    "¿Buscas una laptop literalmente como nueva sin pagar precio de tienda? "
    "Mira esta ASUS Vivobook Go 14. "
    "Viene con su caja original, fundas y cargador original. "
    "Procesador Intel Core i3 N305 de ocho núcleos, ocho gigas de RAM, "
    "256 gigas ese ese de y NumberPad integrado. "
    "Certificada por Tecno Albert Labranza por solo doscientos veinte mil pesos. "
    "Envíos a todo Chile por Bluexpress. Escríbenos ahora por WhatsApp."
)


def _display_word(word: str) -> str:
    """Make spoken phonetic helpers readable in on-screen subtitles."""
    replacements = {
        "N305": "N305",
        "ese": "SSD",
        "doscientos": "220",
        "veinte": "",
        "mil": "mil",
    }
    return word


def probe_duration_sec(audio_path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(audio_path),
        ],
        text=True,
    ).strip()
    return float(out)


async def generate(text: str, voice: str, rate: str, audio_out: Path, captions_out: Path) -> None:
    audio_out.parent.mkdir(parents=True, exist_ok=True)
    captions_out.parent.mkdir(parents=True, exist_ok=True)

    communicate = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    words: list[dict] = []

    with open(audio_out, "wb") as audio_file:
        async for chunk in communicate.stream():
            ctype = chunk.get("type")
            if ctype == "audio":
                audio_file.write(chunk["data"])
            elif ctype == "WordBoundary":
                start_ms = int(chunk["offset"] / 10_000)
                dur_ms = int(chunk["duration"] / 10_000)
                token = str(chunk.get("text", "")).strip()
                if token:
                    words.append(
                        {
                            "text": token,
                            "startMs": start_ms,
                            "endMs": start_ms + max(dur_ms, 80),
                        }
                    )

    duration_sec = probe_duration_sec(audio_out)

    # Fallback if WordBoundary was empty
    if not words:
        raw_words = text.split()
        step_ms = int((duration_sec * 1000) / max(1, len(raw_words)))
        for idx, w in enumerate(raw_words):
            words.append({"text": w, "startMs": idx * step_ms, "endMs": (idx + 1) * step_ms})

    # Clean phonetic tokens in visual captions (e.g. "ese ese de" -> "SSD")
    cleaned_words: list[dict] = []
    i = 0
    while i < len(words):
        if (
            i + 2 < len(words)
            and words[i]["text"].lower() == "ese"
            and words[i + 1]["text"].lower() == "ese"
            and words[i + 2]["text"].lower() == "de"
        ):
            cleaned_words.append(
                {
                    "text": "SSD",
                    "startMs": words[i]["startMs"],
                    "endMs": words[i + 2]["endMs"],
                }
            )
            i += 3
            continue
        cleaned_words.append(words[i])
        i += 1

    # Group into punchy 3-word caption chunks for Instagram Reels
    chunks: list[dict] = []
    chunk_size = 3
    for idx in range(0, len(cleaned_words), chunk_size):
        group = cleaned_words[idx : idx + chunk_size]
        chunks.append(
            {
                "startMs": group[0]["startMs"],
                "endMs": group[-1]["endMs"],
                "words": group,
            }
        )

    payload = {
        "voice": voice,
        "durationSec": round(duration_sec, 3),
        "chunks": chunks,
    }
    captions_out.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"[OK] Audio: {audio_out} ({duration_sec:.2f}s), {len(cleaned_words)} palabras, {len(chunks)} bloques")


def main() -> int:
    reels_dir = Path(__file__).resolve().parents[1]
    audio_out = reels_dir / "public" / "voiceover.mp3"
    captions_out = reels_dir / "src" / "captions.json"
    voice = sys.argv[1] if len(sys.argv) > 1 else "es-CL-LorenzoNeural"
    asyncio.run(generate(DEFAULT_TEXT, voice, "+8%", audio_out, captions_out))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
