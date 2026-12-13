---
name: instagram-remotion-reels
description: >-
  Guía y flujo completo para diseñar y renderizar Reels verticales (1080x1920, 9:16)
  para Instagram con Remotion en Tecno Albert Laptops. Usa tipografía editorial
  (Cormorant Garamond + Jost), paleta blanco y azul limpia, zonas seguras de Instagram,
  ritmo visual de 30 fps y sincronización con audio/subtítulos.
---

# Skill: Instagram Reels con Remotion — Tecno Albert Laptops

## 1. Formato y Especificaciones Técnicas
- **Resolución:** `1080 x 1920` (9:16 vertical), `30 fps`, códec H.264 (`mp4`) + AAC (`48 kHz`).
- **Duración ideal:** `13 a 18 segundos` (aprox. `390–540 frames`), ritmo dinámico con cambios de escena cada `2.5–3.5 s`.
- **Zonas seguras de Instagram (Safe Zones):**
  - Margen superior libre: mínimo `140 px` (evita superposición con barra superior de Reels).
  - Margen inferior libre: mínimo `360 px` (reservado para descripción, audio y botones de Instagram).
  - Margen lateral izquierdo/derecho: `64 px` mínimo (especialmente derecha por íconos de like/comentar/compartir).

## 2. Identidad Visual (Variante Blanco & Azul)
- **Tipografías (misma línea de la web):**
  - Display / Títulos: `Cormorant Garamond` (weights 600, 700).
  - Cuerpo / Specs / Subtítulos: `Jost` (weights 400, 500, 600, 700).
- **Paleta Blanco + Azul predominante:**
  - Fondo principal: Blanco limpio `#ffffff` y Azul hielo muy suave `#f3f7fc` / `#e8f1fb`.
  - Azul principal (marca): `#1d4ed8` / `#0f3b7a` (azul profundo elegante) y `#2563eb` (azul vibrante para badges y acentos).
  - Texto oscuro legible: `#0f172a` (slate profundo) y `#475569` para subtítulos secundarios.

## 3. Estructura Narrativa de Alto Retención (4 Actos)
1. **Hook (0s – 2.5s):** Pregunta o gancho directo + foto principal de la laptop con zoom suave (`spring` + `interpolate`) + badge **"Como Nueva · Caja Original"**.
2. **Producto & Diferenciador (2.5s – 7s):** Cambio a ángulo frontal/teclado + 3–4 píldoras clave (CPU, RAM, SSD, pantalla/extras) entrando escalonadas (`6–8 frames` de desfase).
3. **Respaldo Tecno Albert (7s – 11s):** Ángulo de puertos/tapa + sello **100% Piezas Originales · Cargador Original · Garantía Tecno Albert Labranza**.
4. **Cierre / CTA (11s – fin):** Precio fijo grande y claro (`$XXX.XXX CLP`), logo de **Tecno Albert**, **"Envíos a todo Chile por Bluexpress"** y WhatsApp `+569 3073 7118`.

## 4. Comandos de Renderizado
```bash
# Desde reels/
npx remotion render src/index.ts <CompositionId> out/<nombre>.mp4
```
