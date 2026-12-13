# Guía de Blindaje: Cloudflare Tunnel + WAF + Tailscale

Esta configuración asegura que **no abras ningún puerto en tu router**, que el **Panel Admin solo exista dentro de Tailscale** y que bots o ataques DDoS no colapsen tu servidor Linux Mint.

---

## 1. Obtener tu IP privada de Tailscale y configurar `.env`
En tu servidor Linux Mint:
```bash
tailscale ip -4
```
Copia esa IP `100.x.y.z` y colócala en tu `.env` (copiado desde `.env.example`):
```env
INTERNAL_API_KEY=<genera con: openssl rand -hex 32>
REVALIDATE_SECRET=<genera con: openssl rand -hex 32>
TAILSCALE_BIND_IP=100.x.y.z
VERCEL_REVALIDATE_URL=https://llaimacore.vercel.app/api/revalidate
```

Levanta los contenedores Docker en el servidor:
```bash
docker compose up -d --build
```
- Puerto `4000`: escuchando únicamente en `127.0.0.1:4000` (solo lectura).
- Puerto `4001`: escuchando únicamente en `100.x.y.z:4001` (solo accesible desde tus dispositivos conectados a Tailscale).

---

## 2. Configurar Cloudflare Tunnel (`cloudflared`)
1. Autentica `cloudflared` con tu cuenta de Cloudflare:
   ```bash
   cloudflared tunnel login
   ```
2. Crea el túnel y registra el DNS de tu subdominio API (por ejemplo `api.tecnoalbertlabranza.com`):
   ```bash
   cloudflared tunnel create laptops-backend
   cloudflared tunnel route dns laptops-backend api.tecnoalbertlabranza.com
   ```
3. Copia `infra/cloudflared-config.example.yml` hacia `~/.cloudflared/config.yml`, completa el `<TUNNEL-UUID>` y tu hostname.
4. Instala `cloudflared` como servicio del sistema para que inicie automáticamente 24/7:
   ```bash
   sudo cloudflared service install
   sudo systemctl enable --now cloudflared
   ```

---

## 3. Reglas de Firewall (WAF) y Anti-DDoS en Cloudflare Dashboard
En el panel de Cloudflare para tu dominio, configura:

1. **Regla WAF Custom (Bloquear todo lo que no venga con tu llave ni método GET):**
   - **If:** `(http.host eq "api.tecnoalbertlabranza.com" and not http.request.method in {"GET" "HEAD"})` → **Block**
   - **If:** `(http.host eq "api.tecnoalbertlabranza.com" and http.request.uri.path ne "/health" and http.request.headers["x-internal-key"][0] ne "<TU_INTERNAL_API_KEY>")` → **Block**
   *(Nota: todas las rutas de datos `/api/laptops*` y de medios `/media/*` exigen `x-internal-key` también en el backend Python, y el frontend en Vercel hace proxy de las imágenes vía `/api/media/...`, por lo que ningún visitante ni bot llama directamente a `api.tecnoalbertlabranza.com`).*

2. **Rate Limiting Rule:**
   - En `api.tecnoalbertlabranza.com/*`: limitar por IP (ej. > 60 peticiones en 10 segundos → Block 1 hora).

3. **Cache Rule para `/media/*`:**
   - Si usas `/media/*` directo o vía proxy, configura Cache Level: *Cache Everything*, Edge TTL: *1 month*.

---

## 4. Desplegar el Frontend en Vercel
1. Sube la carpeta `frontend/` (o conecta el repo fijando **Root Directory = `frontend`** en Vercel).
2. En **Project Settings → Environment Variables**, agrega:
   - `BACKEND_URL` = `https://api.tecnoalbertlabranza.com`
   - `BACKEND_API_KEY` = mismo valor que `INTERNAL_API_KEY`
   - `REVALIDATE_SECRET` = mismo valor que `REVALIDATE_SECRET`
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` = tu número en formato `569XXXXXXXX`
   - `NEXT_PUBLIC_TECNOALBERT_URL` = `https://tecnoalbertlabranza.vercel.app`
3. Conecta tu dominio propio en Vercel (**Domains**).
