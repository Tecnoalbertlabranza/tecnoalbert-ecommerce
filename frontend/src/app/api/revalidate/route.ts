import crypto from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

const REVALIDATE_SECRET = process.env.REVALIDATE_SECRET || "";

function isValidSecret(provided: string, expected: string): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  const provided = request.headers.get("x-revalidate-secret") || "";
  if (!isValidSecret(provided, REVALIDATE_SECRET)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let slug: string | null = null;
  try {
    const body = (await request.json()) as { slug?: string | null };
    slug = body.slug || null;
  } catch {
    slug = null;
  }

  revalidateTag("laptops");
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  if (slug) {
    revalidateTag(`laptop-${slug}`);
    revalidatePath(`/laptops/${slug}`);
  }

  return NextResponse.json({ revalidated: true, slug });
}
