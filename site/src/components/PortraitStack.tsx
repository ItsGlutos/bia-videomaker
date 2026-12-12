import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";

/** Ordem, enquadramento e descrição de cada Polaroid. */
const PORTRAITS = [
  {
    base: "bia-01",
    width: 900,
    height: 1600,
    focus: "50% 6%",
    description:
      "Bianca sorrindo, de camisa azul-clara, com presilhas de flor no cabelo cacheado",
  },
  {
    base: "bia-02",
    width: 900,
    height: 1600,
    focus: "50% 20%",
    description:
      "Bianca de top preto, com a mão perto do sorriso e unhas vermelhas, em fundo verde-escuro",
  },
  {
    base: "bia-03",
    width: 1500,
    height: 2000,
    focus: "50% 32%",
    description:
      "Bianca em uma selfie de braço estendido, de top preto e cabelo cacheado comprido",
  },
] as const;

/* Só as variantes geradas por scripts/make-photo-variants.py entram no bundle.
   O arquivo original fica como fonte, fora da página. */
const photoModules = import.meta.glob<string>(
  "../assets/bia/*-{480,900,1200}.{jpg,webp}",
  { eager: true, query: "?url", import: "default" },
);

const WIDTHS = [480, 900, 1200] as const;
const SIZES = "(max-width: 600px) 76vw, 440px";

type Variant = { width: number; src: string };

function variantsFor(base: string, ext: "jpg" | "webp"): Variant[] {
  return WIDTHS.flatMap((width) => {
    const src = photoModules[`../assets/bia/${base}-${width}.${ext}`];
    return src ? [{ width, src }] : [];
  });
}

function srcSet(variants: Variant[]) {
  return variants.map((variant) => `${variant.src} ${variant.width}w`).join(", ");
}

const photos = PORTRAITS.flatMap((portrait) => {
  const jpg = variantsFor(portrait.base, "jpg");
  const webp = variantsFor(portrait.base, "webp");
  if (jpg.length === 0) return [];
  const fallback =
    jpg.find((variant) => variant.width === 900) ?? jpg[jpg.length - 1];
  return [{ ...portrait, jpg, webp, fallback: fallback.src }];
});

const TOTAL = photos.length;
const HINT_ID = "portrait-stack-hint";

export function PortraitStack() {
  const [order, setOrder] = useState(() => photos.map((_, index) => index));
  const [focusTarget, setFocusTarget] = useState<number | null>(null);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const flicks = useRef(new Map<number, Animation>());

  useEffect(() => {
    if (focusTarget === null) return;
    buttons.current[focusTarget]?.focus({ preventScroll: true });
    setFocusTarget(null);
  }, [focusTarget]);

  useEffect(() => {
    const activeFlicks = flicks.current;
    return () => {
      activeFlicks.forEach((animation) => animation.cancel());
      activeFlicks.clear();
    };
  }, []);

  if (TOTAL === 0) {
    return (
      <div className="about-portraits" data-reveal>
        <div className="portrait-stack portrait-stack-empty">
          <div className="polaroid polaroid-placeholder">
            <div className="polaroid-card">
              <span className="polaroid-photo polaroid-placeholder-photo">
                <span className="portrait-monogram" aria-hidden="true">
                  B
                </span>
              </span>
              <span className="polaroid-foot">
                <span className="polaroid-name">Retrato a caminho</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /** Peteleco curto no papel; roda em paralelo à transição de profundidade. */
  function kick(index: number, card: HTMLElement) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    flicks.current.get(index)?.cancel();

    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const strength = coarse ? 1 : 0.52;
    const animation = card.animate(
      [
        {
          transform: "translate3d(0, 0, 0) rotate(0deg) scale(1)",
          offset: 0,
          easing: "cubic-bezier(0.16, 0.84, 0.28, 1)",
        },
        {
          transform: `translate3d(${2.2 * strength}px, ${-6 * strength}px, 0) rotate(${1.25 * strength}deg) scale(${1 + 0.005 * strength})`,
          offset: 0.3,
          easing: "cubic-bezier(0.3, 0.6, 0.2, 1)",
        },
        {
          transform: "translate3d(0, 0, 0) rotate(0deg) scale(1)",
          offset: 1,
        },
      ],
      { duration: 190, fill: "none" },
    );
    animation.id = "polaroid-flick";
    flicks.current.set(index, animation);
    animation.addEventListener("finish", () => {
      if (flicks.current.get(index) === animation) flicks.current.delete(index);
      animation.cancel();
    });

    if (coarse && typeof navigator.vibrate === "function") {
      // Toque físico curto onde a API existe (Android; iOS não expõe).
      try {
        navigator.vibrate(8);
      } catch {
        /* vibração indisponível — segue sem haptic */
      }
    }
  }

  function advance(index: number, event: ReactMouseEvent<HTMLButtonElement>) {
    if (TOTAL < 2 || order[0] !== index) return;

    if (event.detail > 0) {
      const card = event.currentTarget.querySelector<HTMLElement>(
        ".polaroid-card",
      );
      if (card) kick(index, card);
    }

    const next = [...order.slice(1), order[0]];
    setOrder(next);
    setFocusTarget(next[0]);
  }

  return (
    <div className="about-portraits" data-reveal>
      <div
        className="portrait-stack"
        role="group"
        aria-label="Retratos da Bianca"
        aria-describedby={HINT_ID}
      >
        {photos.map((photo, index) => {
          const depth = order.indexOf(index);
          const isFront = depth === 0;
          return (
            <button
              type="button"
              key={photo.base}
              className="polaroid"
              data-depth={depth}
              data-front={isFront || undefined}
              tabIndex={isFront ? 0 : -1}
              inert={!isFront}
              style={{ zIndex: 3 - depth }}
              aria-label={
                isFront
                  ? `Foto ${index + 1} de ${TOTAL}: ${photo.description}. Ver a próxima foto.`
                  : undefined
              }
              onClick={(event) => advance(index, event)}
              ref={(element) => {
                buttons.current[index] = element;
              }}
            >
              <span className="polaroid-card">
                <span className="polaroid-photo">
                  <picture>
                    {photo.webp.length > 0 ? (
                      <source
                        type="image/webp"
                        srcSet={srcSet(photo.webp)}
                        sizes={SIZES}
                      />
                    ) : null}
                    <img
                      src={photo.fallback}
                      srcSet={srcSet(photo.jpg)}
                      sizes={SIZES}
                      width={photo.width}
                      height={photo.height}
                      alt={photo.description}
                      style={{ objectPosition: photo.focus }}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  </picture>
                </span>
                <span className="polaroid-foot" aria-hidden="true">
                  <span className="polaroid-name">Bianca</span>
                  <span className="polaroid-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <p className="portrait-hint mono" id={HINT_ID}>
        Toque na foto de cima para ver a de trás
      </p>
    </div>
  );
}
