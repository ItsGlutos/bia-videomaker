import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "../lib/hooks";

/* Estrela de 5 pontas com as pontas levemente arredondadas por curvas
   quadráticas curtas; os vincos internos continuam secos. Coordenadas
   normalizadas em 0–100, com o mesmo raio externo da estrela original. */
const STAR_PATH =
  "M48.9,3.67 Q50,0.33 51.1,3.67 L61.25,34.51 L93.72,34.64 Q97.24,34.65 94.4,36.73 L68.21,55.92 L78.12,86.84 Q79.2,90.19 76.34,88.13 L50,69.14 L23.66,88.13 Q20.8,90.19 21.88,86.84 L31.79,55.92 L5.6,36.73 Q2.76,34.65 6.28,34.64 L38.75,34.51 Z";

/* A estrela de 5 pontas tem apótema ≈ 0.185 do lado do quadro: se o apótema
   passa da metade da diagonal, ela cobre a tela inteira em qualquer rotação. */
const APOTHEM_RATIO = 0.185;
const COVER_MARGIN = 1.06;

/* Px de rolagem em que a estrela entra; antes disso ela ainda está invisível. */
const ENTER_DISTANCE = 110;

/* A janela começa quando o fim do Sobre está a esta fração da tela acima da
   borda de baixo — a estrela cresce enquanto o último trecho do Sobre sai. */
const START_VIEW = 0.6;

/* A dissolução ocupa a maior parte da faixa congelada e termina exatamente
   quando a Pós encosta no topo, então o amarelo some devagar em vez de piscar. */
const FADE_SHARE = 0.82;
const FADE_MIN = 220;
const FADE_MAX = 720;

/* Constante de tempo (s) com que o desenho acompanha o scroll. O atraso curto
   transforma saltos de roda/touch em uma taxa de quadros constante. */
const FOLLOW_TAU = 0.065;

/* Abaixo desta diferença de progresso o desenho encosta no alvo e o loop para. */
const SNAP = 0.0004;

/* Teto de pixels do canvas: mantém o traço nítido em telas retina sem estourar
   memória em monitores 4K/5K. Acima disso o DPR efetivo é reduzido. */
const MAX_CANVAS_PIXELS = 8_000_000;

interface Geometry {
  start: number;
  end: number;
  travel: number;
  vw: number;
  vh: number;
  coverP: number;
  fadeDistance: number;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

/**
 * Transição Sobre → Pós-produção no estilo da troca de slide com estrela do
 * PowerPoint. A janela começa no último trecho do Sobre: a estrela amarela
 * cresce do centro e cobre a seção até o Sobre sair pelo topo. Daí até a
 * Pós-produção encostar no topo, a tela fica congelada em amarelo e é nessa
 * faixa curta que o amarelo se dissolve, devagar, com a próxima seção já no
 * lugar — sem sensação de descida de página e sem revelação em movimento.
 *
 * O desenho é scrub de scroll, mas não copia o scroll quadro a quadro: um
 * loop de rAF persegue o progresso com suavização exponencial e redesenha a
 * estrela em um canvas do tamanho do viewport. Assim o traço continua vetorial
 * e nítido em qualquer escala, sem animar width/height nem recalcular layout.
 */
export function StarTransition() {
  const reduced = usePrefersReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reduced) return;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;

    const starPath = new Path2D(STAR_PATH);
    const fill = getComputedStyle(canvas).color;

    let frame = 0;
    let lastTime = 0;
    let target = 0;
    let current = 0;
    let live = false;
    let pending = false;
    let ready = false;
    let pixelRatio = 1;

    let geometry: Geometry = {
      start: 0,
      end: 1,
      travel: 1,
      vw: 0,
      vh: 0,
      coverP: 0.5,
      fadeDistance: FADE_MIN,
    };

    const setLive = (next: boolean) => {
      if (live === next) return;
      live = next;
      canvas.classList.toggle("is-live", next);
      // O grão fixo fica invisível sob a estrela e, se continuar compondo,
      // derruba a taxa de quadros do canvas em telas de 60/120 Hz.
      document.documentElement.classList.toggle("star-live", next);
    };

    // Enquanto a estrela cresce, a Pós não pode aparecer no rodapé: ela só
    // entra em cena quando o amarelo já cobre a tela inteira.
    const setPending = (next: boolean) => {
      if (pending === next) return;
      pending = next;
      document.documentElement.classList.toggle("star-pending", next);
    };

    const resizeCanvas = (vw: number, vh: number) => {
      const raw = window.devicePixelRatio || 1;
      const budget = Math.sqrt(MAX_CANVAS_PIXELS / Math.max(1, vw * vh));
      const next = Math.min(raw, 2, budget);
      const width = Math.max(1, Math.round(vw * next));
      const height = Math.max(1, Math.round(vh * next));
      pixelRatio = next;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    };

    const render = (p: number) => {
      const { travel, vw, vh, coverP, fadeDistance } = geometry;

      const base = Math.max(vw, vh) * 0.42;
      const small = base * 0.14;
      const big = ((Math.hypot(vw, vh) / 2) / APOTHEM_RATIO) * COVER_MARGIN;

      const grow = easeInOutSine(clamp(p / coverP, 0, 1));
      const size = lerp(small, big, grow);
      const rotation = lerp(-18, 54, clamp(p / (coverP + 0.1), 0, 1));

      const enter = easeInOutSine(
        clamp((p * travel) / ENTER_DISTANCE, 0, 1),
      );
      const dissolve = easeInOutSine(
        clamp(((1 - p) * travel) / fadeDistance, 0, 1),
      );
      const opacity = Math.min(enter, dissolve);
      const on = opacity > 0.001;

      canvas.style.opacity = opacity.toFixed(3);
      setLive(on);
      setPending(on && p < coverP);

      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      ctx.clearRect(0, 0, vw, vh);
      if (!on) return;

      const scale = size / 100;
      ctx.fillStyle = fill;
      ctx.translate(vw / 2, vh / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(scale, scale);
      ctx.translate(-50, -50);
      ctx.fill(starPath);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    };

    const step = (now: number) => {
      frame = 0;
      const dt =
        lastTime === 0 ? 1 / 60 : Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const remaining = target - current;
      if (Math.abs(remaining) <= SNAP) {
        current = target;
        render(current);
        return;
      }

      current += remaining * (1 - Math.exp(-dt / FOLLOW_TAU));
      render(current);
      frame = requestAnimationFrame(step);
    };

    const wake = () => {
      if (frame) return;
      lastTime = 0;
      frame = requestAnimationFrame(step);
    };

    const sync = () => {
      const about = wrap.previousElementSibling;
      const post = wrap.nextElementSibling;
      if (!about || !post) return;

      const scroll = window.scrollY;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const aboutEnd = about.getBoundingClientRect().bottom + scroll;
      const postTop = post.getBoundingClientRect().top + scroll;

      const growSpan = vh * START_VIEW;
      const start = aboutEnd - growSpan;
      const end = postTop;
      const travel = Math.max(1, end - start);
      // Faixa congelada entre o Sobre sair pelo topo e a Pós encostar no topo.
      const frozenSpan = Math.max(0, end - aboutEnd);

      geometry = {
        start,
        end,
        travel,
        vw,
        vh,
        // Cobertura total quando o Sobre termina de sair pelo topo (aboutEnd).
        coverP: clamp(growSpan / travel, 0.3, 0.8),
        // A faixa congelada vira o tempo da dissolução, sem começar antes da
        // cobertura total.
        fadeDistance: Math.min(
          frozenSpan,
          clamp(frozenSpan * FADE_SHARE, FADE_MIN, FADE_MAX),
        ),
      };
      resizeCanvas(vw, vh);

      target = clamp((scroll - start) / travel, 0, 1);

      if (!ready) {
        ready = true;
        current = target;
        render(current);
        return;
      }

      // Um salto de navegação que pula a janela inteira não deve disparar a
      // estrela: só anima se ela já estava em cena ou se o scroll entrou nela.
      if (!live && (target === 0 || target === 1)) {
        current = target;
        render(current);
        return;
      }

      if (target === current) {
        render(current);
        return;
      }

      wake();
    };

    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);

    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;
    observer?.observe(wrap);
    if (wrap.previousElementSibling) {
      observer?.observe(wrap.previousElementSibling);
    }

    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      observer?.disconnect();
      if (frame) cancelAnimationFrame(frame);
      document.documentElement.classList.remove("star-live", "star-pending");
    };
  }, [reduced]);

  if (reduced) {
    return (
      <div className="star-transition star-transition--static" aria-hidden="true">
        <svg className="star-static" viewBox="0 0 100 100" focusable="false">
          <path d={STAR_PATH} fill="currentColor" />
        </svg>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="star-transition" aria-hidden="true">
      <div className="star-overlay">
        <canvas ref={canvasRef} className="star-canvas" />
      </div>
    </div>
  );
}
