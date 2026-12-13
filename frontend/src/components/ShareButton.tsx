"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

interface ShareButtonProps {
  title: string;
  priceText: string;
}

export function ShareButton({ title, priceText }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = window.location.href;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title,
          text: `${title} — ${priceText} en LlaimaCore (Tecno Albert Labranza)`,
          url,
        });
        return;
      } catch {
        // Fallback a copiar enlace si el usuario cancela o falla share
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Silencio si el navegador bloquea portapapeles
    }
  };

  return (
    <button type="button" onClick={handleShare} className="btn-outline" style={{ width: "100%" }}>
      {copied ? <Check size={17} /> : <Share2 size={17} />}
      <span>{copied ? "Enlace copiado" : "Compartir este equipo"}</span>
    </button>
  );
}
