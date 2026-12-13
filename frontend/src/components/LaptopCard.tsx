import Link from "next/link";
import { Laptop as LaptopIcon, ShieldCheck } from "lucide-react";
import { formatClp } from "@/lib/api";
import { CATEGORY_LABELS, Laptop, STATUS_LABELS } from "@/lib/types";

export function LaptopCard({ laptop }: { laptop: Laptop }) {
  const coverUrl = laptop.image_urls?.[0];
  const isSold = laptop.status === "vendida";

  return (
    <article className="laptop-card" style={isSold ? { opacity: 0.78 } : undefined}>
      <Link href={`/laptops/${laptop.slug}`} className="card-media">
        {coverUrl ? (
          <img src={coverUrl} alt={laptop.title} loading="lazy" />
        ) : (
          <div className="card-placeholder">
            <LaptopIcon size={36} />
            <span>{laptop.brand} {laptop.model}</span>
          </div>
        )}
        <span className="badge-top-left">Grado A+ · Original</span>
        <span className={`badge-status badge-${laptop.status}`}>
          {STATUS_LABELS[laptop.status]}
        </span>
      </Link>

      <div className="card-body">
        <div className="card-meta-row">
          <span>{CATEGORY_LABELS[laptop.category]}</span>
          <span>{laptop.sku}</span>
        </div>

        <Link href={`/laptops/${laptop.slug}`}>
          <h3 className="card-title">{laptop.title}</h3>
        </Link>

        {/* Ley de Miller: máximo 4 datos clave escaneables en la tarjeta */}
        <ul className="card-specs" aria-label="Especificaciones principales">
          <li className="spec-pill" title={laptop.cpu}>
            <strong>CPU:</strong> {laptop.cpu.split("(")[0].trim()}
          </li>
          <li className="spec-pill" title={laptop.ram}>
            <strong>RAM:</strong> {laptop.ram}
          </li>
          <li className="spec-pill" title={laptop.storage}>
            <strong>SSD:</strong> {laptop.storage}
          </li>
          <li className="spec-pill" title={laptop.screen}>
            <strong>Pant:</strong> {laptop.screen.split("(")[0].trim()}
          </li>
        </ul>

        <div className="card-trust-tag">
          <ShieldCheck size={15} />
          <span>Cargador original · Garantía {laptop.warranty_months} meses</span>
        </div>

        <div className="card-footer">
          <div className="price-block">
            {laptop.reference_price_clp && laptop.reference_price_clp > laptop.price_clp ? (
              <span className="price-ref">{formatClp(laptop.reference_price_clp)}</span>
            ) : null}
            <span className="price-main">{formatClp(laptop.price_clp)}</span>
            <span className="price-note">Precio fijo contado / transf.</span>
          </div>

          <Link href={`/laptops/${laptop.slug}`} className="btn-forest">
            Ver equipo
          </Link>
        </div>
      </div>
    </article>
  );
}
