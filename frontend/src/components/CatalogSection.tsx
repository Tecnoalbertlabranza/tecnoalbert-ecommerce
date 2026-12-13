"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { LaptopCard } from "@/components/LaptopCard";
import { CATEGORY_LABELS, Laptop, LaptopCategory } from "@/lib/types";

interface CatalogSectionProps {
  items: Laptop[];
  isDemo: boolean;
}

const USAGE_FILTERS: Array<{ value: "all" | LaptopCategory; label: string }> = [
  { value: "all", label: "Todos los equipos" },
  { value: "oficina_estudio", label: CATEGORY_LABELS.oficina_estudio },
  { value: "ultrabook_ejecutiva", label: CATEGORY_LABELS.ultrabook_ejecutiva },
  { value: "programacion", label: CATEGORY_LABELS.programacion },
  { value: "diseno_ingenieria", label: CATEGORY_LABELS.diseno_ingenieria },
  { value: "gamer_pro", label: CATEGORY_LABELS.gamer_pro },
];

export function CatalogSection({ items, isDemo }: CatalogSectionProps) {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<"all" | LaptopCategory>("all");
  const [selectedBrand, setSelectedBrand] = useState<string>("all");
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(true);
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc">("featured");

  const brands = useMemo(() => {
    return Array.from(new Set(items.map((item) => item.brand))).sort();
  }, [items]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      if (onlyAvailable && item.status === "vendida") return false;
      if (selectedCategory !== "all" && item.category !== selectedCategory) return false;
      if (selectedBrand !== "all" && item.brand !== selectedBrand) return false;
      if (q) {
        const haystack = [
          item.sku,
          item.brand,
          item.model,
          item.title,
          item.cpu,
          item.ram,
          item.storage,
          item.graphics,
          item.screen,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => a.price_clp - b.price_clp);
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => b.price_clp - a.price_clp);
    }
    return list;
  }, [items, onlyAvailable, searchQuery, selectedCategory, selectedBrand, sortBy]);

  return (
    <section id="catalogo" className="catalog-section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Catálogo Certificado</h2>
            <p className="section-subtitle">
              Elige según el uso que necesitas. Fotos reales y estado verificado equipo por equipo.
            </p>
          </div>
          <span className="section-subtitle">
            Mostrando <strong>{filtered.length}</strong>{" "}
            {filtered.length === 1 ? "equipo" : "equipos"}
          </span>
        </div>

        {isDemo ? (
          <div className="demo-banner">
            Vista previa con equipos de ejemplo (aún no hay conexión configurada con{" "}
            <code>BACKEND_URL</code>). Una vez conectes tu servidor, se mostrará tu inventario real.
          </div>
        ) : null}

        <div className="filters-bar">
          <div className="search-box">
            <Search size={18} className="search-icon" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por modelo, procesador, RAM o SSD (ej. ThinkPad, Core i7, 16 GB)..."
              aria-label="Buscar laptops"
              className="search-input"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="search-clear"
                aria-label="Limpiar búsqueda"
              >
                <X size={16} />
              </button>
            ) : null}
          </div>

          {/* Ley de Hick: filtros rápidos por uso en chips horizontales cómodos en móvil */}
          <div className="chips-scroll" role="tablist" aria-label="Filtrar por uso">
            {USAGE_FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                role="tab"
                aria-selected={selectedCategory === filter.value}
                className={`chip ${selectedCategory === filter.value ? "active" : ""}`}
                onClick={() => setSelectedCategory(filter.value)}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="filters-controls">
            <div className="select-group">
              <select
                aria-label="Filtrar por marca"
                className="filter-select"
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
              >
                <option value="all">Todas las marcas</option>
                {brands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>

              <select
                aria-label="Ordenar catálogo"
                className="filter-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "featured" | "price_asc" | "price_desc")}
              >
                <option value="featured">Ordenar: Destacadas</option>
                <option value="price_asc">Precio: Menor a mayor</option>
                <option value="price_desc">Precio: Mayor a menor</option>
              </select>
            </div>

            <label style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", fontSize: "0.88rem", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
              />
              <span>Solo disponibles / reservadas</span>
            </label>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div
            style={{
              background: "#ffffff",
              border: "1px solid var(--color-mist)",
              borderRadius: "var(--radius-md)",
              padding: "2.5rem 1.5rem",
              textAlign: "center",
              color: "var(--color-ash)",
            }}
          >
            <p style={{ marginBottom: "0.9rem" }}>
              No encontramos laptops con ese filtro en este momento.
            </p>
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
                setSelectedBrand("all");
                setOnlyAvailable(false);
              }}
            >
              Ver todo el catálogo
            </button>
          </div>
        ) : (
          <div className="laptops-grid">
            {filtered.map((laptop) => (
              <LaptopCard key={laptop.id} laptop={laptop} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
