import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "../lib/hooks";

const FIVE_POINTS =
  "50,2 60.88,35.03 95.65,35.17 67.6,55.72 78.21,88.83 50,68.5 21.79,88.83 32.4,55.72 4.35,35.17 39.12,35.03";

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

/* A estrela de 5 pontas tem apótema ≈ 0.185 do lado do quadro: se o apótema
   passa da metade da diagonal, ela cobre a tela inteira em qualquer rotação. */
const APOTHEM_RATIO = 0.185;
const COVER_MARGIN = 1.06;

/**
 * Transição Sobre → Pós-produção no estilo da troca de slide com estrela do
 * PowerPoint. A janela da transição começa quando a última tela do Sobre fecha
 * o viewport: a estrela amarela cresce do centro e cobre a seção; daí até a
 * Pós-produção encostar no topo do viewport, a tela fica congelada em amarelo
 * (o usuário rola, mas nada se move); a dissolução só acontece no fim, quando
 * a próxima seção já está exatamente no lugar — sem sensação de descida de
 * página e sem revelação em movimento.
 */
export function StarTransition() {
  const reduced = usePrefersReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const starRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (reduced) return;
    const wrap = wrapRef.current;
    const star = starRef.current;
    if (!wrap || !star) return;

    let frame = 0;

    const read = () => {
      frame = 0;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const scroll = window.scrollY;
      const about = wrap.previousElementSibling;
      const post = wrap.nextElementSibling;
      const wrapTop = wrap.getBoundingClientRect().top + scroll;
      const aboutEnd = about
        ? about.getBoundingClientRect().bottom + scroll
        : wrapTop;
      const postTop = post
        ? post.getBoundingClientRect().top + scroll
        : wrap.getBoundingClientRect().bottom + scroll;

      // Janela da transição: do viewport cheio do Sobre até a Pós no topo.
      const start = aboutEnd - vh;
      const travel = Math.max(1, postTop - start);
      const p = clamp((scroll - start) / travel, 0, 1);

      const base = Math.max(vw, vh) * 0.42;
      const small = base * 0.14;
      const big = ((Math.hypot(vw, vh) / 2) / APOTHEM_RATIO) * COVER_MARGIN;

      // Cobertura completa quando o último pixel do Sobre sai pelo topo.
      const growEnd = clamp(vh / travel, 0.3, 0.8);
      const grow = easeInOutSine(clamp(p / growEnd, 0, 1));
      const size = lerp(small, big, grow);
      const rotation = lerp(-18, 54, clamp(p / (growEnd + 0.1), 0, 1));

      // Entra suave nos primeiros pixels e dissolve só no fim, ainda cobrindo.
      const enterEnd = clamp(110 / travel, 0.01, 0.12);
      const fadeDistance = clamp(vh * 0.2, 140, 260);
      const fadeStart = Math.max(enterEnd + 0.1, 1 - fadeDistance / travel);
      const enter = easeInOutSine(clamp(p / enterEnd, 0, 1));
      const dissolve =
        1 - easeInOutSine(clamp((p - fadeStart) / (1 - fadeStart), 0, 1));

      star.style.width = `${size.toFixed(2)}px`;
      star.style.height = `${size.toFixed(2)}px`;
      star.style.transform = `translate3d(${(((vw - size) / 2) || 0).toFixed(2)}px, ${(((vh - size) / 2) || 0).toFixed(2)}px, 0) rotate(${rotation.toFixed(2)}deg)`;
      const on = scroll >= start && scroll <= postTop;
      star.style.opacity = on ? Math.min(enter, dissolve).toFixed(3) : "0";
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(onScroll) : null;
    observer?.observe(wrap);
    if (wrap.previousElementSibling) {
      observer?.observe(wrap.previousElementSibling);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      observer?.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reduced]);

  if (reduced) {
    return (
      <div className="star-transition star-transition--static" aria-hidden="true">
        <svg className="star-static" viewBox="0 0 100 100" focusable="false">
          <polygon points={FIVE_POINTS} fill="currentColor" />
        </svg>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="star-transition" aria-hidden="true">
      <div className="star-overlay">
        <svg ref={starRef} className="star" viewBox="0 0 100 100" focusable="false">
          <polygon points={FIVE_POINTS} fill="currentColor" />
        </svg>
      </div>
    </div>
  );
}
