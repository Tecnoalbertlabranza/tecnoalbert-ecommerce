import { Banknote, HelpCircle, ShieldCheck, Truck } from "lucide-react";

const FAQS = [
  {
    icon: ShieldCheck,
    question: "¿Por qué los precios son fijos?",
    answer:
      "Cada equipo pasa por selección estricta (Grado A+, literalmente como nuevo), mantención térmica preventiva, pruebas completas y viene con su cargador original. Ajustamos el valor al máximo desde el inicio para evitar regateos.",
  },
  {
    icon: Banknote,
    question: "¿Cuáles son los medios de pago?",
    answer:
      "Aceptamos transferencia bancaria y efectivo en entregas presenciales en Labranza / Temuco. Al no sumar comisiones de pasarela, mantenemos el precio publicado lo más conveniente posible.",
  },
  {
    icon: Truck,
    question: "¿Hacen envíos a otras regiones?",
    answer:
      "Sí. Realizamos entregas presenciales en Labranza y Temuco (donde puedes probar el equipo con calma) y enviamos a todo Chile por Bluexpress bien embalado, previa transferencia y envío de respaldo fotográfico/video.",
  },
  {
    icon: HelpCircle,
    question: "¿Qué respaldo y garantía tienen?",
    answer:
      "Todos los equipos pertenecen a la división de ventas de Tecno Albert Labranza: son 100% piezas originales sin reparaciones previas e incluyen garantía directa de servicio técnico.",
  },
];

export function FaqSection() {
  return (
    <section id="como-comprar" className="faq-section" aria-label="Cómo comprar y preguntas frecuentes">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Cómo Comprar y Preguntas Frecuentes</h2>
            <p className="section-subtitle">
              Transparencia total desde la reserva hasta la entrega en tus manos.
            </p>
          </div>
        </div>

        <div className="faq-grid">
          {FAQS.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.question} className="faq-card">
                <div className="faq-header">
                  <Icon size={20} className="trust-icon" />
                  <h3>{item.question}</h3>
                </div>
                <p>{item.answer}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
