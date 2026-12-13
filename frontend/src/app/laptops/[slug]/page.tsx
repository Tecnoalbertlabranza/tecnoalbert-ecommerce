import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import { Footer } from "@/components/Footer";
import { LaptopGallery } from "@/components/LaptopGallery";
import { Navbar } from "@/components/Navbar";
import { ShareButton } from "@/components/ShareButton";
import { buildWhatsappUrl, fetchLaptopBySlug, formatClp } from "@/lib/api";
import { CATEGORY_LABELS, STATUS_LABELS } from "@/lib/types";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { item } = await fetchLaptopBySlug(slug);
  if (!item) {
    return { title: "Equipo no encontrado | Tecno Albert Laptops" };
  }

  const price = formatClp(item.price_clp);
  const title = `${item.title} — ${price} | Tecno Albert Laptops`;
  const description = `${item.condition_grade}. ${item.cpu}, ${item.ram}, ${item.storage}. Cargador original y garantía Tecno Albert Labranza.`;
  const ogImage = item.image_urls?.[0] || "/images/logo_empresa.png";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "es_CL",
      images: [ogImage],
    },
  };
}

export default async function LaptopDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { item } = await fetchLaptopBySlug(slug);

  if (!item) {
    notFound();
  }

  const waUrl = buildWhatsappUrl(item);
  const priceText = formatClp(item.price_clp);
  const isSold = item.status === "vendida";

  return (
    <>
      <Navbar />
      <main className="detail-page">
        <div className="container">
          <Link href="/#catalogo" className="breadcrumb">
            <ArrowLeft size={16} />
            <span>Volver al catálogo</span>
          </Link>

          <div className="detail-grid">
            <div className="detail-gallery-area">
              <LaptopGallery title={item.title} images={item.image_urls} />
            </div>

            <section
              className="checklist-box detail-description-area"
              aria-label="Descripción y certificación"
            >
              <h3>Certificación Tecno Albert Labranza</h3>
              <p style={{ marginBottom: "0.9rem", color: "var(--color-ink)", fontSize: "0.95rem" }}>
                {item.description}
              </p>

              {item.highlights.length > 0 ? (
                <ul className="checklist-items" style={{ marginBottom: "1rem" }}>
                  {item.highlights.map((hl) => (
                    <li key={hl}>
                      <CheckCircle2 size={17} color="#226b49" style={{ flexShrink: 0, marginTop: 3 }} />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              ) : null}

              <h4 style={{ fontSize: "0.95rem", fontWeight: 600, marginBottom: "0.55rem", color: "var(--color-forest-dk)" }}>
                Pruebas y mantención realizadas antes de publicar
              </h4>
              <ul className="checklist-items">
                {item.checklist.map((check) => (
                  <li key={check}>
                    <ShieldCheck size={17} color="#4a6578" style={{ flexShrink: 0, marginTop: 3 }} />
                    <span>{check}</span>
                  </li>
                ))}
              </ul>
            </section>

            <aside className="detail-panel detail-panel-area">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                <span style={{ fontSize: "0.8rem", color: "var(--color-ash)", fontWeight: 600 }}>
                  {item.sku} · {CATEGORY_LABELS[item.category]}
                </span>
                <span className={`badge-status badge-${item.status}`} style={{ position: "static" }}>
                  {STATUS_LABELS[item.status]}
                </span>
              </div>

              <h1 className="detail-title">{item.title}</h1>
              {item.subtitle ? (
                <p style={{ color: "var(--color-ash)", fontSize: "0.95rem" }}>{item.subtitle}</p>
              ) : null}

              <div
                style={{
                  background: "var(--color-smoke)",
                  padding: "1rem",
                  borderRadius: "var(--radius-sm)",
                  borderLeft: "4px solid var(--color-gold)",
                }}
              >
                {item.reference_price_clp && item.reference_price_clp > item.price_clp ? (
                  <div className="price-ref">Ref. nuevo en tienda: {formatClp(item.reference_price_clp)}</div>
                ) : null}
                <div className="price-main" style={{ fontSize: "1.85rem" }}>
                  {priceText}
                </div>
                <div className="price-note" style={{ fontSize: "0.82rem", marginTop: "0.2rem" }}>
                  Precio fijo (efectivo presencial o transferencia) · {item.condition_grade}
                </div>
              </div>

              {!isSold ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-forest"
                  style={{ width: "100%", padding: "0.95rem 1.25rem", fontSize: "1rem" }}
                >
                  <MessageCircle size={19} />
                  <span>Lo quiero · Consultar / Reservar por WhatsApp</span>
                </a>
              ) : (
                <div
                  style={{
                    background: "#eceae6",
                    color: "#55524d",
                    padding: "0.9rem 1rem",
                    borderRadius: "var(--radius-sm)",
                    textAlign: "center",
                    fontWeight: 600,
                  }}
                >
                  Este equipo ya fue vendido. Revisa otras unidades disponibles en el catálogo.
                </div>
              )}

              <ShareButton title={item.title} priceText={priceText} />

              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "0.6rem",
                  background: "#f3f7fa",
                  border: "1px solid #d6e2eb",
                  borderRadius: "var(--radius-sm)",
                  padding: "0.75rem 0.9rem",
                  fontSize: "0.84rem",
                  color: "var(--color-forest-dk)",
                }}
              >
                <Truck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  Entrega presencial en <strong>Labranza / Temuco</strong> (efectivo o transferencia) y{" "}
                  <strong>envíos a todo Chile por Bluexpress</strong>.
                </span>
              </div>

              <div className="specs-table" aria-label="Ficha técnica completa">
                <div className="spec-row">
                  <span className="spec-label">Origen</span>
                  <span>{item.origin_label}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">Procesador</span>
                  <span>{item.cpu}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">Memoria RAM</span>
                  <span>{item.ram}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">Almacenamiento</span>
                  <span>{item.storage}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">Pantalla</span>
                  <span>{item.screen}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">Gráficos</span>
                  <span>{item.graphics}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">Batería</span>
                  <span>{item.battery_health}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">Teclado</span>
                  <span>{item.keyboard_layout}</span>
                </div>
                {item.ports ? (
                  <div className="spec-row">
                    <span className="spec-label">Puertos</span>
                    <span>{item.ports}</span>
                  </div>
                ) : null}
                {item.weight ? (
                  <div className="spec-row">
                    <span className="spec-label">Peso</span>
                    <span>{item.weight}</span>
                  </div>
                ) : null}
                <div className="spec-row">
                  <span className="spec-label">Cargador</span>
                  <span>{item.charger_included ? "Cargador original incluido" : "Consultar"}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">Garantía</span>
                  <span>{item.warranty_months} meses con Tecno Albert Labranza</span>
                </div>
              </div>
            </aside>
          </div>
        </div>

        {/* Ley de Fitts en móvil: barra fija inferior con precio y botón WhatsApp grande al alcance del pulgar */}
        {!isSold ? (
          <div className="sticky-mobile-cta">
            <div>
              <div style={{ fontSize: "0.72rem", color: "var(--color-ash)" }}>Precio fijo</div>
              <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--color-forest-dk)" }}>
                {priceText}
              </div>
            </div>
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn-forest">
              <MessageCircle size={18} />
              <span>Reservar por WhatsApp</span>
            </a>
          </div>
        ) : null}
      </main>
      <Footer />
    </>
  );
}
