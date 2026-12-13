"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Laptop as LaptopIcon, X } from "lucide-react";

interface LaptopGalleryProps {
  title: string;
  images: string[];
}

export function LaptopGallery({ title, images }: LaptopGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const currentUrl = images[activeIndex];
  const hasMultiple = images.length > 1;

  const goPrev = () => {
    if (!images.length) return;
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goNext = () => {
    if (!images.length) return;
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || !hasMultiple) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta < 0) goNext();
    else goPrev();
  };

  useEffect(() => {
    const activeThumb = thumbRefs.current[activeIndex];
    if (activeThumb) {
      activeThumb.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [activeIndex]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
      if (e.key === "ArrowRight") setActiveIndex((prev) => (prev + 1) % images.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, images.length]);

  return (
    <div>
      <div
        className="gallery-main"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {currentUrl ? (
          <>
            <img
              src={currentUrl}
              alt={`${title} — vista ${activeIndex + 1}`}
              onClick={() => setLightboxOpen(true)}
              style={{ cursor: "zoom-in" }}
              draggable={false}
            />
            {hasMultiple ? (
              <span className="gallery-counter">
                {activeIndex + 1} / {images.length}
              </span>
            ) : null}
            <button
              type="button"
              className="gallery-zoom-btn"
              onClick={() => setLightboxOpen(true)}
              aria-label="Ampliar foto"
            >
              <Expand size={14} />
              <span>Ampliar</span>
            </button>
            {hasMultiple ? (
              <>
                <button
                  type="button"
                  className="gallery-arrow gallery-arrow-left"
                  onClick={goPrev}
                  aria-label="Foto anterior"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="gallery-arrow gallery-arrow-right"
                  onClick={goNext}
                  aria-label="Foto siguiente"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            ) : null}
          </>
        ) : (
          <div className="card-placeholder" style={{ height: "100%" }}>
            <LaptopIcon size={48} />
            <span>{title}</span>
          </div>
        )}
      </div>

      {hasMultiple ? (
        <div className="gallery-thumbs" role="list" aria-label="Galería de fotos">
          {images.map((url, idx) => (
            <button
              key={url}
              ref={(el) => {
                thumbRefs.current[idx] = el;
              }}
              type="button"
              className={`thumb-btn ${idx === activeIndex ? "active" : ""}`}
              onClick={() => setActiveIndex(idx)}
              aria-label={`Ver foto ${idx + 1}`}
            >
              <img src={url} alt={`${title} miniatura ${idx + 1}`} />
            </button>
          ))}
        </div>
      ) : null}

      {lightboxOpen && currentUrl ? (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Vista ampliada de ${title}`}
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            className="lightbox-close"
            onClick={() => setLightboxOpen(false)}
            aria-label="Cerrar vista ampliada"
          >
            <X size={22} />
          </button>

          <div
            className="lightbox-content"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <img src={currentUrl} alt={`${title} — vista ampliada ${activeIndex + 1}`} />
            {hasMultiple ? (
              <div className="lightbox-nav">
                <button type="button" className="btn-gold" onClick={goPrev} aria-label="Foto anterior">
                  <ChevronLeft size={18} /> Anterior
                </button>
                <span style={{ color: "#ffffff", fontSize: "0.9rem" }}>
                  {activeIndex + 1} / {images.length}
                </span>
                <button type="button" className="btn-gold" onClick={goNext} aria-label="Foto siguiente">
                  Siguiente <ChevronRight size={18} />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
