import { TECNOALBERT_URL } from "@/lib/api";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
          <img
            src="/images/logo_empresa.png"
            alt="Tecno Albert Labranza"
            style={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              background: "#ffffff",
              padding: 2,
              objectFit: "contain",
            }}
          />
          <div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem", color: "#ffffff" }}>
              Tecno Albert Laptops
            </div>
            <div style={{ fontSize: "0.82rem", color: "rgba(255,255,255,0.68)" }}>
              Labranza &amp; Temuco · Parte del ecosistema Tecno Albert Labranza
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", fontSize: "0.86rem" }}>
          <a href={TECNOALBERT_URL} target="_blank" rel="noopener noreferrer" style={{ color: "#e8cfa0" }}>
            Ir a Servicio Técnico Tecno Albert Labranza →
          </a>
        </div>
      </div>
    </footer>
  );
}
