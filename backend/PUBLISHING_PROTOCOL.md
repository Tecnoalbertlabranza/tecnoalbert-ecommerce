# Protocolo de Publicación Asistida — Tecno Albert Laptops

Este documento define las reglas obligatorias que debe seguir cualquier sesión de Antigravity al procesar una carpeta nueva desde `/media/bastian/DiscoServidor/FotosVentaLaptops/FotosEntradaLaptops`.

## 1. Inspección y Extracción desde Fotos de Entrada
- Leer todas las imágenes de la carpeta de entrada.
- Extraer modelo exacto / código MTM / generación (ej. `20X2S28D00` → `Lenovo ThinkPad L14 Gen 2 Intel`), CPU, RAM, almacenamiento, gráficos, teclado (Español/Inglés, retroiluminado), lector de huellas y estado físico.
- **Compuerta 1 (Datos faltantes):** Si falta cualquier dato crítico (precio CLP, CPU, RAM, SSD, o confirmación de extras clave), **detenerse y preguntar al dueño antes de preparar la publicación**.

## 2. Regla Estricta de Fotos Stock (Exactitud del Modelo)
- Obtener imágenes oficiales del fabricante (por ejemplo Lenovo PSREF) o de estudio en la mayor resolución posible (sin marcas de agua), preferentemente en formato 4:3 sobre fondo blanco limpio y convertidas a **WebP**.
- **Verificación visual obligatoria antes de guardar en `FotosSalidaLaptops`:** comparar las fotos reales de entrada contra las fotos stock elegidas comprobando:
  1. Generación y variante exacta (Intel vs. AMD, color exacto del chasis).
  2. Posición de bisagras, bisel y modelo impreso (ej. `L14`, `T14`).
  3. Botón de encendido, lector de huellas, TrackPoint y distribución de puertos laterales.
- Nunca usar imágenes de otra generación o modelo parecido aunque el nombre comercial sea similar.
- Si existe una variación regional menor en el teclado (ej. equipo físico en Español con `Ñ` vs. render oficial en Inglés), declararlo explícitamente en `keyboard_layout` y en la descripción.

## 3. Aprobación y Publicación
1. Guardar las imágenes WebP + `ficha.json` (`estado_flujo: "pendiente_aprobacion"`) + `preview.md` en `/media/bastian/DiscoServidor/FotosVentaLaptops/FotosSalidaLaptops/<AAAA-MM-DD_marca-modelo_nn>/`.
2. **Compuerta 2:** Esperar aprobación explícita del dueño antes de subir al backend.
3. Tras aprobación, ejecutar `backend/scripts/publish_laptop.py <carpeta> --approved` (o aprobar desde el Panel Admin privado en Tailscale puerto `4001`), que registra en SQLite, guarda las imágenes y dispara la revalidación en Vercel.
