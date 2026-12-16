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

/* A dissolução é por tempo, não por rolagem: a estrela segura a cobertura por
   um instante e some devagar, com a Pós já parada no topo. */
const FADE_HOLD_MS = 90;
const FADE_MS = 820;

/* Se a rolagem passar além disso (fração da tela) depois da cobertura, a
   dissolução é encerrada na hora para o amarelo não perseguir o conteúdo. */
const FADE_MAX_SCROLL = 0.6;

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
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

/**
 * Transição Sobre → Pós-produção no estilo da troca de slide com estrela do
 * PowerPoint. Não existe faixa reservada entre as seções: a janela é o último
 * viewport do Sobre (do fim do Sobre encostar na borda de baixo até ele sair
 * pelo topo), exatamente a rolagem natural entre uma seção e outra.
 *
 * Durante essa tela a estrela amarela cresce do centro até cobrir tudo,
 * enquanto a Pós-produção fica fora de cena. Ao cobrir, a Pós já está no topo
 * e a estrela se dissolve por tempo (não por rolagem), revelando a seção
 * parada no lugar. Rolar de volta desfaz tudo de forma simétrica.
 *
 * O desenho é vetorial em um canvas do tamanho do viewport, com suavização
 * exponencial do progresso para o traço acompanhar o scroll sem degraus.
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
    let dismissStart: number | null = null;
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

    const enterOpacity = (p: number) =>
      easeInOutSine(clamp((p * geometry.travel) / ENTER_DISTANCE, 0, 1));

    const render = (p: number, opacity: number) => {
      const { vw, vh } = geometry;

      const base = Math.max(vw, vh) * 0.42;
      const small = base * 0.14;
      const big = ((Math.hypot(vw, vh) / 2) / APOTHEM_RATIO) * COVER_MARGIN;

      const grow = easeInOutSine(clamp(p, 0, 1));
      const size = lerp(small, big, grow);
      const rotation = lerp(-18, 54, clamp(p / 1.1, 0, 1));

      const on = opacity > 0.001;
      canvas.style.opacity = opacity.toFixed(3);
      setLive(on);
      setPending(on && p < 0.9995);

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
      let settling = Math.abs(remaining) > SNAP;
      if (settling) {
        current += remaining * (1 - Math.exp(-dt / FOLLOW_TAU));
      } else {
        current = target;
      }

      const scroll = window.scrollY;
      // O scroll pode parar 1px antes do fim por arredondamento de fração.
      const reachedEnd = scroll >= geometry.end - 1;
      let opacity: number;
      let keepGoing = settling;

      if (reachedEnd) {
        // A rolagem chegou ao fim da janela: a estrela precisa estar cobrindo
        // tudo antes de o relógio da dissolução começar.
        if (Math.abs(1 - current) > 0.0008) {
          opacity = 1;
          keepGoing = true;
        } else {
          current = 1;
          if (dismissStart === null) dismissStart = now;
          const elapsed = now - dismissStart;
          if (scroll > geometry.end + geometry.vh * FADE_MAX_SCROLL) {
            opacity = 0;
            dismissStart = null;
            keepGoing = false;
          } else {
            const t = clamp((elapsed - FADE_HOLD_MS) / FADE_MS, 0, 1);
            opacity = 1 - easeInOutSine(t);
            keepGoing = t < 1;
          }
        }
      } else {
        dismissStart = null;
        opacity = enterOpacity(current);
      }

      render(current, opacity);
      if (keepGoing) frame = requestAnimationFrame(step);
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

      // A janela é o último viewport do Sobre, sem faixa extra entre seções.
      // O fim usa o mesmo offset do scroll-padding dos links de navegação:
      // clicar em "Pós-produção" cai exatamente no fim da janela.
      const padTop =
        parseFloat(
          getComputedStyle(document.documentElement).scrollPaddingTop,
        ) || 0;
      const end = Math.max(aboutEnd, postTop) - padTop;
      const start = aboutEnd - vh;
      const travel = Math.max(1, end - start);

      geometry = { start, end, travel, vw, vh };
      resizeCanvas(vw, vh);

      target =
        scroll >= end - 1 ? 1 : clamp((scroll - start) / travel, 0, 1);
      if (scroll <= start) target = 0;

      if (!ready) {
        ready = true;
        current = target;
        render(
          target,
          target > 0 && target < 1 ? enterOpacity(target) : 0,
        );
        return;
      }

      // Um salto de navegação que pula a janela inteira não dispara a estrela.
      if (!live && (target === 0 || target === 1)) {
        current = target;
        dismissStart = null;
        render(target, 0);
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
