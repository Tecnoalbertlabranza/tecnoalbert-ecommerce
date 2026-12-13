import { Award, BatteryCharging, Cpu, ShieldCheck } from "lucide-react";

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "100% Piezas Originales",
    desc: "Equipos importados sin intervenciones ni fallas previas.",
  },
  {
    icon: Cpu,
    title: "Mantención Preventiva",
    desc: "Limpieza interna, pasta térmica y pruebas completas.",
  },
  {
    icon: BatteryCharging,
    title: "Cargador Original Incluido",
    desc: "Batería verificada y fuente original de fábrica.",
  },
  {
    icon: Award,
    title: "Precios Fijos y Garantía",
    desc: "Valor transparente con respaldo de Tecno Albert Labranza.",
  },
];

export function TrustBar() {
  return (
    <section className="trust-section" aria-label="Garantías de compra">
      <div className="container trust-grid">
        {PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="trust-item">
              <Icon size={22} className="trust-icon" />
              <div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
