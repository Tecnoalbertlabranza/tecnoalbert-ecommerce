import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadCormorant } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadJost } from "@remotion/google-fonts/Jost";
import captionsData from "./captions.json";

const { fontFamily: FONT_DISPLAY } = loadCormorant("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});
const { fontFamily: FONT_BODY } = loadJost("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

const BLUE_DARK = "#0f3b7a";
const BLUE_PRIMARY = "#1d4ed8";
const BLUE_BRIGHT = "#2563eb";
const BLUE_SOFT = "#dbeafe";
const SLATE_TEXT = "#0f172a";
const SLATE_MUTED = "#475569";

interface CaptionWord {
  text: string;
  startMs: number;
  endMs: number;
}

interface CaptionChunk {
  startMs: number;
  endMs: number;
  words: CaptionWord[];
}

const StudioBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 45) * 28;

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(165deg, #ffffff 0%, #f4f8ff 48%, #e6f0ff 100%)",
      }}
    >
      {/* Orbes suaves azules sobre blanco */}
      <div
        style={{
          position: "absolute",
          top: -160 + drift,
          right: -140,
          width: 680,
          height: 680,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(37,99,235,0.16) 0%, rgba(37,99,235,0) 70%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 240 - drift,
          left: -180,
          width: 720,
          height: 720,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(15,59,122,0.12) 0%, rgba(15,59,122,0) 72%)",
        }}
      />
      {/* Grilla sutil técnica */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(to right, rgba(29,78,216,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(29,78,216,0.035) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />
    </AbsoluteFill>
  );
};

const TopBrandHeader: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });

  return (
    <div
      style={{
        position: "absolute",
        top: 105,
        left: 64,
        right: 64,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [-22, 0])}px)`,
        zIndex: 20,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          background: "rgba(255,255,255,0.92)",
          border: `1.5px solid ${BLUE_SOFT}`,
          borderRadius: 999,
          padding: "10px 22px 10px 12px",
          boxShadow: "0 10px 28px rgba(15, 59, 122, 0.10)",
        }}
      >
        <Img
          src={staticFile("logo_empresa.png")}
          style={{
            width: 58,
            height: 58,
            borderRadius: "50%",
            objectFit: "contain",
            background: "#ffffff",
            border: `2px solid ${BLUE_SOFT}`,
          }}
        />
        <div>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 30,
              fontWeight: 700,
              color: BLUE_DARK,
              lineHeight: 1.05,
            }}
          >
            Tecno Albert
          </div>
          <div
            style={{
              fontFamily: FONT_BODY,
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: BLUE_BRIGHT,
            }}
          >
            Labranza · Equipos Certificados
          </div>
        </div>
      </div>

      <div
        style={{
          background: BLUE_DARK,
          color: "#ffffff",
          fontFamily: FONT_BODY,
          fontSize: 19,
          fontWeight: 600,
          padding: "12px 22px",
          borderRadius: 999,
          boxShadow: "0 10px 24px rgba(15, 59, 122, 0.22)",
        }}
      >
        Estado Como Nueva
      </div>
    </div>
  );
};

const SceneWrapper: React.FC<{ children: React.ReactNode; durationInFrames: number }> = ({
  children,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(
    frame,
    [Math.max(10, durationInFrames - 10), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut) }}>
      {children}
    </AbsoluteFill>
  );
};

const AnimatedLaptopVisual: React.FC<{ src: string; scaleBase?: number; maxHeight?: number }> = ({
  src,
  scaleBase = 1,
  maxHeight = 640,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });
  const floatY = Math.sin(frame / 18) * 10;
  const kenBurns = interpolate(frame, [0, 200], [0.97, 1.04], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        transform: `translateY(${interpolate(pop, [0, 1], [60, 0]) + floatY}px) scale(${
          scaleBase * interpolate(pop, [0, 1], [0.88, 1]) * kenBurns
        })`,
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          maxWidth: 920,
          maxHeight,
          objectFit: "contain",
          filter: "drop-shadow(0 28px 46px rgba(15, 59, 122, 0.24))",
        }}
      />
    </div>
  );
};

const AnimatedCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const chunks = captionsData.chunks as CaptionChunk[];
  const activeChunk = chunks.find(
    (c, idx) =>
      currentMs >= c.startMs - 40 &&
      (currentMs <= c.endMs + 220 || (idx < chunks.length - 1 && currentMs < chunks[idx + 1].startMs))
  );

  if (!activeChunk) return null;

  const chunkStartFrame = Math.floor((activeChunk.startMs / 1000) * fps);
  const pop = spring({
    frame: Math.max(0, frame - chunkStartFrame),
    fps,
    config: { damping: 15, stiffness: 220 },
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 300,
        left: 56,
        right: 56,
        display: "flex",
        justifyContent: "center",
        zIndex: 40,
        transform: `scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
      }}
    >
      <div
        style={{
          background: "rgba(15, 59, 122, 0.96)",
          border: "2px solid rgba(255, 255, 255, 0.30)",
          borderRadius: 26,
          padding: "16px 32px",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "10px 14px",
          boxShadow: "0 18px 44px rgba(15, 59, 122, 0.34)",
          maxWidth: 920,
        }}
      >
        {activeChunk.words.map((word, idx) => {
          const isActive = currentMs >= word.startMs - 30 && currentMs <= word.endMs + 90;
          return (
            <span
              key={`${word.startMs}-${idx}`}
              style={{
                fontFamily: FONT_BODY,
                fontSize: 42,
                fontWeight: 700,
                lineHeight: 1.15,
                padding: "4px 12px",
                borderRadius: 12,
                background: isActive ? "#ffffff" : "transparent",
                color: isActive ? BLUE_DARK : "#ffffff",
                transform: isActive ? "scale(1.06)" : "scale(1)",
              }}
            >
              {word.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const VivobookReel: React.FC = () => {
  const { durationInFrames } = useVideoConfig();

  // Escenas sincronizadas al audio de edge-tts
  const s1Dur = 186; // 0s -> 6.2s
  const s2Start = 186;
  const s2Dur = 114; // 6.2s -> 10.0s
  const s3Start = 300;
  const s3Dur = 240; // 10.0s -> 18.0s
  const s4Start = 540;
  const s4Dur = Math.max(120, durationInFrames - s4Start); // 18.0s -> fin

  return (
    <AbsoluteFill>
      <StudioBackdrop />
      <Audio src={staticFile("voiceover.mp3")} />
      <TopBrandHeader />

      {/* ESCENA 1: HOOK */}
      <Sequence from={0} durationInFrames={s1Dur}>
        <SceneWrapper durationInFrames={s1Dur}>
          <div
            style={{
              padding: "245px 68px 420px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              height: "100%",
              textAlign: "center",
            }}
          >
            <div>
              <div
                style={{
                  display: "inline-block",
                  fontFamily: FONT_BODY,
                  fontSize: 23,
                  fontWeight: 600,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: BLUE_BRIGHT,
                  background: "#ffffff",
                  border: `1.5px solid ${BLUE_SOFT}`,
                  padding: "10px 24px",
                  borderRadius: 999,
                  marginBottom: 24,
                }}
              >
                Open-Box · Estado de Tienda
              </div>
              <h1
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: 82,
                  fontWeight: 700,
                  color: BLUE_DARK,
                  lineHeight: 1.02,
                }}
              >
                ASUS Vivobook Go 14
              </h1>
              <p
                style={{
                  fontFamily: FONT_BODY,
                  fontSize: 31,
                  fontWeight: 500,
                  color: SLATE_MUTED,
                  marginTop: 14,
                }}
              >
                Literalmente como nueva · Color Mixed Black
              </p>
            </div>

            <AnimatedLaptopVisual src="laptop/01-portada.png" maxHeight={650} />
          </div>
        </SceneWrapper>
      </Sequence>

      {/* ESCENA 2: CAJA + FUNDAS + CARGADOR ORIGINAL */}
      <Sequence from={s2Start} durationInFrames={s2Dur}>
        <SceneWrapper durationInFrames={s2Dur}>
          <div
            style={{
              padding: "245px 68px 420px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              height: "100%",
              textAlign: "center",
            }}
          >
            <div>
              <h2
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: 74,
                  fontWeight: 700,
                  color: BLUE_DARK,
                  lineHeight: 1.05,
                }}
              >
                Completa Como Nueva
              </h2>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  gap: 14,
                  marginTop: 26,
                }}
              >
                {["Caja Original", "Todas sus Fundas", "Cargador Original ASUS"].map((tag) => (
                  <span
                    key={tag}
                    style={{
                      fontFamily: FONT_BODY,
                      fontSize: 25,
                      fontWeight: 600,
                      color: "#ffffff",
                      background: BLUE_PRIMARY,
                      padding: "12px 24px",
                      borderRadius: 999,
                      boxShadow: "0 10px 24px rgba(29, 78, 216, 0.22)",
                    }}
                  >
                    ✓ {tag}
                  </span>
                ))}
              </div>
            </div>

            <AnimatedLaptopVisual src="laptop/05-tapa.png" maxHeight={620} />
          </div>
        </SceneWrapper>
      </Sequence>

      {/* ESCENA 3: ESPECIFICACIONES + NUMBERPAD */}
      <Sequence from={s3Start} durationInFrames={s3Dur}>
        <SceneWrapper durationInFrames={s3Dur}>
          <div
            style={{
              padding: "225px 64px 485px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              height: "100%",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <h2
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: 68,
                  fontWeight: 700,
                  color: BLUE_DARK,
                  lineHeight: 1.04,
                }}
              >
                Ideal Oficina y Estudio
              </h2>
            </div>

            <AnimatedLaptopVisual src="laptop/02-frontal.png" maxHeight={410} />

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 18,
                width: "100%",
              }}
            >
              {[
                { label: "Procesador", val: "Intel Core i3-N305 (8 Núcleos)" },
                { label: "Memoria RAM", val: "8 GB DDR4 · 3200 MHz" },
                { label: "Almacenamiento", val: "256 GB SSD Rápido" },
                { label: "Extras", val: "NumberPad 2.0 + Teclado Ñ" },
              ].map((spec) => (
                <div
                  key={spec.label}
                  style={{
                    background: "#ffffff",
                    border: `2px solid ${BLUE_SOFT}`,
                    borderLeft: `6px solid ${BLUE_BRIGHT}`,
                    borderRadius: 18,
                    padding: "18px 20px",
                    boxShadow: "0 12px 28px rgba(15, 59, 122, 0.08)",
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT_BODY,
                      fontSize: 18,
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      color: BLUE_BRIGHT,
                    }}
                  >
                    {spec.label}
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_BODY,
                      fontSize: 27,
                      fontWeight: 700,
                      color: SLATE_TEXT,
                      marginTop: 4,
                    }}
                  >
                    {spec.val}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SceneWrapper>
      </Sequence>

      {/* ESCENA 4: PRECIO FIJO + ENVÍO BLUEXPRESS + WHATSAPP */}
      <Sequence from={s4Start} durationInFrames={s4Dur}>
        <SceneWrapper durationInFrames={s4Dur}>
          <div
            style={{
              padding: "225px 68px 485px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
              height: "100%",
              textAlign: "center",
            }}
          >
            <AnimatedLaptopVisual src="laptop/03-angulo-izq.png" maxHeight={420} />

            <div
              style={{
                width: "100%",
                background: "#ffffff",
                border: `2px solid ${BLUE_SOFT}`,
                borderRadius: 28,
                padding: "30px 34px",
                boxShadow: "0 20px 50px rgba(15, 59, 122, 0.14)",
              }}
            >
              <div
                style={{
                  fontFamily: FONT_BODY,
                  fontSize: 22,
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.14em",
                  color: BLUE_BRIGHT,
                }}
              >
                Precio Fijo Transparente
              </div>
              <div
                style={{
                  fontFamily: FONT_BODY,
                  fontSize: 94,
                  fontWeight: 700,
                  color: BLUE_DARK,
                  lineHeight: 1.05,
                  margin: "8px 0 12px",
                }}
              >
                $220.000
              </div>
              <div
                style={{
                  fontFamily: FONT_BODY,
                  fontSize: 25,
                  fontWeight: 500,
                  color: SLATE_MUTED,
                  marginBottom: 22,
                }}
              >
                Garantía Tecno Albert Labranza · Envíos a todo Chile por Bluexpress
              </div>
              <div
                style={{
                  display: "inline-block",
                  background: BLUE_PRIMARY,
                  color: "#ffffff",
                  fontFamily: FONT_BODY,
                  fontSize: 29,
                  fontWeight: 700,
                  padding: "16px 38px",
                  borderRadius: 999,
                  boxShadow: "0 12px 26px rgba(29, 78, 216, 0.28)",
                }}
              >
                WhatsApp: +56 9 3073 7118
              </div>
            </div>
          </div>
        </SceneWrapper>
      </Sequence>

      {/* SUBTÍTULOS ANIMADOS SINCRONIZADOS */}
      <AnimatedCaptions />
    </AbsoluteFill>
  );
};
