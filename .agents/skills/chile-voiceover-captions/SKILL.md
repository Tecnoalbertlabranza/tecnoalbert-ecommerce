---
name: chile-voiceover-captions
description: >-
  Genera locución neural en español de Chile con edge-tts y extrae marcas de tiempo
  por palabra (WordBoundary) para renderizar subtítulos animados de alto impacto
  sincronizados frame a frame en Remotion.
---

# Skill: Voz Neural Chilena + Subtítulos Sincronizados (`edge-tts` + Remotion)

## 1. Voces Recomendadas (Español de Chile, sin API key)
- Masculina natural: `es-CL-LorenzoNeural`
- Femenina natural: `es-CL-CatalinaNeural`
- Velocidad sugerida para Reels dinámicos: `rate="+8%"` (ágil, claro y comercial, sin sonar acelerado).

## 2. Reglas de Guion para Locución Comercial
- Frases cortas (máx. 8–12 palabras por oración) para mantener ritmo rápido.
- Escribir montos como se leen naturalmente en Chile (ej. `"doscientos veinte mil pesos"` en el TTS, mientras en pantalla se muestra `"$220.000 CLP"`).
- Evitar siglas difíciles de pronunciar: escribir `"ese ese de"` o `"256 gigas SSD"`, `"Core i3"`.

## 3. Generación de Audio + JSON de Subtítulos por Palabra
Usar el script `reels/scripts/generate_voice.py` con `backend/.venv/bin/python`:
- Lee un archivo JSON o texto de guion.
- Emite `audio.mp3` y `captions.json` con arreglo de palabras `{ text, startMs, endMs }` obtenido directamente de eventos `WordBoundary` de `edge-tts`.
- También agrupa automáticamente en bloques cortos de **3 a 4 palabras** para que los subtítulos en Instagram sean grandes, fáciles de leer y llamativos, resaltando la palabra activa en azul `#2563eb` / blanco sobre píldora oscura o tarjeta contrastada.

## 4. Sincronización en Remotion
- Calcular `durationInFrames = Math.ceil((audioDurationSec + 0.8) * 30)` usando `ffprobe` para que el audio nunca se corte al final.
- Montar `<Audio src={staticFile("voiceover.mp3")} />` dentro de la composición principal.
- Mostrar las palabras activas usando `useCurrentFrame()` y `fps` (`currentMs = (frame / fps) * 1000`), animando con `spring()` cada cambio de bloque.
