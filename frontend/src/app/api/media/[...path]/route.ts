import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = (process.env.BACKEND_URL || "").replace(/\/+$/, "");
const BACKEND_API_KEY = process.env.BACKEND_API_KEY || "";
const SAFE_SEGMENT = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,120}$/;

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  if (!BACKEND_URL) {
    return NextResponse.json({ error: "Backend no configurado" }, { status: 404 });
  }

  const { path } = await context.params;
  if (!path || path.length !== 2 || !SAFE_SEGMENT.test(path[0]) || !SAFE_SEGMENT.test(path[1])) {
    return NextResponse.json({ error: "Ruta inválida" }, { status: 400 });
  }

  const targetUrl = `${BACKEND_URL}/media/${encodeURIComponent(path[0])}/${encodeURIComponent(path[1])}`;
  try {
    const upstream = await fetch(targetUrl, {
      headers: {
        "x-internal-key": BACKEND_API_KEY,
      },
      next: { revalidate: 3600 },
    });

    if (!upstream.ok) {
      return NextResponse.json({ error: "Imagen no encontrada" }, { status: upstream.status });
    }

    const buffer = await upstream.arrayBuffer();
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": upstream.headers.get("Content-Type") || "image/webp",
        "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      },
    });
  } catch {
    return NextResponse.json({ error: "Error obteniendo imagen" }, { status: 502 });
  }
}
