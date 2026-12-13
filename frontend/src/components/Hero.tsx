import { CheckCircle2, ShieldCheck } from "lucide-react";
import { TECNOALBERT_URL } from "@/lib/api";
import { BRAND } from "@/lib/brand";

export function Hero() {
  return (
    <section className="hero">
      <div className="container hero-grid">
        <div>
          <div className="hero-eyebrow">
            <ShieldCheck size={15} />
            <span>{BRAND.name} · Respaldo {BRAND.parentName}</span>
          </div>
          <h1 className="hero-title">
            Laptops Importadas Seminuevas en Estado de Tienda
          </h1>
          <p className="hero-desc">
            Desde La Araucanía para todo Chile: equipos corporativos seleccionados en{" "}
            <strong>{BRAND.name}</strong>, 100% originales sin piezas cambiadas, con cargador
            original y mantención preventiva de <strong>{BRAND.parentName}</strong>. Precios
            fijos, transparentes y con garantía real de taller.
          </p>
          <div className="hero-cta-row">
            <a href="#catalogo" className="btn-gold">
              Ver Laptops Disponibles
            </a>
            <a
              href={TECNOALBERT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline"
              style={{ color: "#ffffff", borderColor: "rgba(255,255,255,0.28)" }}
            >
              Conocer Servicio Técnico Tecno Albert
            </a>
          </div>
        </div>

        <aside className="hero-seal-card" aria-label="Estándar de calidad LlaimaCore">
          <h2 className="hero-seal-title">Sello Grado A+ Certificado</h2>
          <ul className="hero-seal-list">
            <li>
              <CheckCircle2 size={18} color="#e8cfa0" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>Estado estético y funcional equivalente a equipo nuevo</span>
            </li>
            <li>
              <CheckCircle2 size={18} color="#e8cfa0" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>100% componentes originales de fábrica (sin reparaciones previas)</span>
            </li>
            <li>
              <CheckCircle2 size={18} color="#e8cfa0" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>Mantención térmica preventiva y testeo de laboratorio incluidos</span>
            </li>
            <li>
              <CheckCircle2 size={18} color="#e8cfa0" style={{ flexShrink: 0, marginTop: 2 }} />
              <span>Cargador original + garantía directa {BRAND.parentName}</span>
            </li>
          </ul>
        </aside>
      </div>
    </section>
  );
}
