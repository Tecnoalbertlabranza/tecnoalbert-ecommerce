"use client";

import { MessageCircle } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/api";

export default function HomeError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Hola Tecno Albert Labranza, estoy intentando ver el catálogo de laptops."
  )}`;

  return (
    <main
      style={{
        minHeight: "75vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem 1rem",
      }}
    >
      <div
        style={{
          maxWidth: "480px",
          width: "100%",
          background: "#ffffff",
          border: "1px solid var(--color-mist)",
          borderRadius: "var(--radius-md)",
          padding: "2rem 1.5rem",
          textAlign: "center",
          display: "grid",
          gap: "1rem",
        }}
      >
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: "1.9rem", color: "var(--color-forest-dk)" }}>
          Estamos actualizando el catálogo
        </h1>
        <p style={{ color: "var(--color-ash)", fontSize: "0.94rem" }}>
          Nuestro inventario en tiempo real está reconectando. Puedes reintentar en unos segundos o
          consultarnos directo por WhatsApp.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", justifyContent: "center" }}>
          <button type="button" className="btn-forest" onClick={() => reset()}>
            Reintentar ahora
          </button>
          <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn-gold">
            <MessageCircle size={17} />
            <span>Consultar por WhatsApp</span>
          </a>
        </div>
      </div>
    </main>
  );
}
