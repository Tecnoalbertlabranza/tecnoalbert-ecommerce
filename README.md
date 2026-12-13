# Tecno Albert Laptops — Arquitectura Frontend + Backend

Tienda de laptops importadas **Seminuevas Grado A+**, integrada al ecosistema de **Tecno Albert Labranza**.

El proyecto está separado limpiamente en dos capas independientes:
- **Frontend (`frontend/`) en Vercel:** nunca se vuelve a subir ni editar cuando llega una laptop nueva. Solo consulta al backend por API y muestra el catálogo e imágenes actualizadas.
- **Backend (`backend/` + `data/`) 24/7 en Linux Mint (Docker):** guarda la base de datos SQLite (`data/laptops.db`), optimiza/sirve las imágenes WebP (`data/media/`), expone el catálogo seguro detrás de Cloudflare Tunnel y ofrece un Panel Admin privado por Tailscale.

---

## 1. Estructura Ordenada del Proyecto

```text
PaginaVentaLaptops/
├── .env.example                 # Variables del servidor (llaves, Tailscale, rutas)
├── docker-compose.yml           # Levanta backend-public (:4000) y backend-admin (:4001)
├── backend/
│   ├── app/
│   │   ├── config.py            # Configuración central por variables de entorno
│   │   ├── database.py          # Base de datos SQLite WAL (tabla laptops + índices)
│   │   ├── security.py          # Verificación x-internal-key y protección de rutas
│   │   ├── ingest.py            # Validación de ficha, conversión WebP y compuerta de aprobación
│   │   ├── public_app.py        # Puerto 4000: API SOLO LECTURA (GET) para Vercel + Cloudflare
│   │   ├── admin_app.py         # Puerto 4001: Panel Admin privado (solo Tailscale / localhost)
│   │   └── templates/admin.html # Interfaz web privada para editar precios/estados
│   ├── scripts/
│   │   ├── publish_laptop.py    # Sube al backend una carpeta aprobada de FotosSalidaLaptops
│   │   └── backup_db.py         # Crea respaldo seguro en caliente de data/laptops.db
│   ├── tests/test_core.py       # Pruebas unitarias de BD, seguridad, ingesta y respaldos
│   └── PUBLISHING_PROTOCOL.md   # Reglas de verificación de modelo y publicación con Antigravity
├── frontend/
│   ├── src/app/                 # Páginas Next.js (/, /laptops/[slug], /api/media, /api/revalidate)
│   ├── src/components/          # Navbar, Hero, CatalogSection, LaptopGallery, FaqSection, etc.
│   ├── src/lib/                 # Cliente tipado hacia BACKEND_URL (types.ts, api.ts)
│   └── .env.example             # Variables de entorno para Vercel
└── infra/
    ├── cloudflared-config.example.yml
    └── CLOUDFLARE_Y_TAILSCALE.md
```

---

## 2. Flujo Diario para Subir una Laptop Nueva (Sin Tocar el Frontend)

1. Guardas fotos reales + capturas de especificaciones en `/media/bastian/DiscoServidor/FotosVentaLaptops/FotosEntradaLaptops/<carpeta>/`.
2. Le indicas a Antigravity la carpeta. Antigravity:
   - Identifica modelo exacto y especificaciones (y te avisa si falta algún dato como precio o detalle clave).
   - Busca fotos stock oficiales del modelo exacto verificado chasis-por-chasis.
   - Guarda la propuesta lista en `/media/bastian/DiscoServidor/FotosVentaLaptops/FotosSalidaLaptops/<slug>/`.
3. Cuando apruebas, se publica al backend:
   ```bash
   python3 backend/scripts/publish_laptop.py <nombre_carpeta> --approved
   ```
   *(O desde el botón **"Aprobar y Publicar"** en el Panel Admin privado de Tailscale).*
4. En segundos (vía `/api/revalidate` o automáticamente dentro de 60s), la nueva laptop aparece en el frontend sin tocar ni redesplegar Vercel.

---

## 3. Verificación y Respaldo
```bash
# Tests del backend
python3 -m unittest discover -s backend/tests -v

# Respaldo en caliente de la base de datos SQLite
python3 backend/scripts/backup_db.py
```
