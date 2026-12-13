import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { TECNOALBERT_URL, WHATSAPP_NUMBER } from "@/lib/api";
import { BRAND } from "@/lib/brand";

export function Navbar() {
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hola ${BRAND.name} (${BRAND.parentName}), quiero consultar por una laptop del catálogo.`
  )}`;

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link href="/" className="brand">
          <img
            src="/images/logo_empresa.png"
            alt={`Logo ${BRAND.parentName}`}
            className="brand-logo"
          />
          <div className="brand-text">
            <div className="brand-title">{BRAND.name}</div>
            <div className="brand-sub">{BRAND.tagline}</div>
          </div>
        </Link>

        <nav className="nav-actions" aria-label="Navegación principal">
          <Link href="/#catalogo" className="nav-link">
            Catálogo
          </Link>
          <Link href="/#como-comprar" className="nav-link">
            Cómo Comprar
          </Link>
          <a
            href={TECNOALBERT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link"
          >
            Servicio Técnico
          </a>
          <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn-gold">
            <MessageCircle size={17} />
            <span>WhatsApp</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
