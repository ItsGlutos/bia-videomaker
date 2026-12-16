import { useCallback, useEffect, useRef, useState } from "react";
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

/* Tempos do morph, em ms: a estrela cresce, segura a tela coberta, a seção
   troca por baixo do amarelo e então dissolve sobre a próxima página. */
const GROW_MS = 620;
const HOLD_MS = 140;
const FADE_MS = 820;

/* Teto de pixels do canvas: mantém o traço nítido em telas retina sem estourar
   memória em monitores 4K/5K. Acima disso o DPR efetivo é reduzido. */
const MAX_CANVAS_PIXELS = 8_000_000;

/* Janela em que um clique em link âncora não deve travar a rolagem no fim do
   Sobre (a navegação precisa passar direto para a seção escolhida). */
const ANCHOR_SKIP_MS = 1800;

/* Margem em px que o usuário precisa subir para o prompt se desfazer. */
const RELEASE_UP_PX = 8;

/* Carência inicial para a restauração de scroll do navegador não acionar o prompt. */
const STARTUP_GRACE_MS = 350;

/* Teclas que empurram a página para baixo: bloqueadas enquanto o prompt está
   ativo. As de subir (ArrowUp, PageUp, Home, Shift+Espaço) continuam livres. */
const DOWN_KEYS = new Set(["ArrowDown", "PageDown", "End", " "]);

/* Teclas de rolagem bloqueadas nos dois sentidos durante o morph. */
const BLOCK_KEYS = new Set([
  "ArrowDown",
  "ArrowUp",
  "PageDown",
  "PageUp",
  "Home",
  "End",
  " ",
]);

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

/* scroll-behavior: smooth no html faria o salto por baixo do amarelo animar;
   este helper força o posicionamento instantâneo. */
const jumpTo = (y: number) => {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo(0, y);
  root.style.scrollBehavior = previous;
};

type Phase = "idle" | "prompt" | "morph";

interface Geometry {
  vw: number;
  vh: number;
  /* Onde o Sobre termina de ser lido: a última tela preenche o viewport. */
  lockY: number;
  /* Onde a Pós fica posicionada como um link âncora a deixaria. */
  endY: number;
}

/**
 * Transição Sobre → Pós-produção em estilo de morph, sem rolagem:
 * ao chegar ao fim do Sobre, o avanço para baixo é bloqueado (subir continua
 * livre) e um botão "Continuar" aparece. O clique dispara a estrela: ela cresce
 * do centro até cobrir a tela enquanto o Sobre permanece parado, a página salta
 * para a Pós-produção por baixo do amarelo, e a estrela se dissolve revelando a
 * nova seção já no lugar. Só então a rolagem é liberada.
 *
 * Concluído o morph uma vez, ele não se repete nesta visita: dali em diante o
 * fim do Sobre rola normalmente para a Pós-produção (só recarregando o site o
 * prompt volta).
 *
 * A estrela é vetorial, desenhada em um canvas do tamanho do viewport na
 * resolução da tela, com DPR limitado e teto de pixels.
 */
export function StarTransition() {
  const reduced = usePrefersReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [phase, setPhaseState] = useState<Phase>("idle");
  const phaseRef = useRef<Phase>("idle");
  const startRef = useRef<() => void>(() => {});

  const setPhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhaseState(next);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;

    const starPath = new Path2D(STAR_PATH);
    const fill = getComputedStyle(canvas).color;

    let frame = 0;
    let pixelRatio = 1;
    let live = false;
    let locked = false;
    let lockedY = 0;
    let done = false;
    let animating = false;
    let prevScroll = window.scrollY;
    let skipUntil = 0;
    let touchStartY: number | null = null;
    let blockersOn = false;
    let geo: Geometry | null = null;
    const readyAt = performance.now() + STARTUP_GRACE_MS;

    const refreshGeometry = () => {
      const about =
        document.getElementById("sobre") ?? wrap.previousElementSibling;
      const post = document.getElementById("pos");
      if (!about || !post) return null;
      const scroll = window.scrollY;
      const vh = window.innerHeight;
      const aboutEnd = about.getBoundingClientRect().bottom + scroll;
      const postTop = post.getBoundingClientRect().top + scroll;
      const padTop =
        parseFloat(
          getComputedStyle(document.documentElement).scrollPaddingTop,
        ) || 0;
      geo = {
        vw: window.innerWidth,
        vh,
        lockY: aboutEnd - vh,
        endY: Math.max(aboutEnd, postTop) - padTop,
      };
      return geo;
    };

    const setLive = (next: boolean) => {
      if (live === next) return;
      live = next;
      canvas.classList.toggle("is-live", next);
      // O grão fixo fica invisível sob a estrela e, se continuar compondo,
      // derruba a taxa de quadros do canvas em telas de 60/120 Hz.
      document.documentElement.classList.toggle("star-live", next);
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

    const draw = (p: number, opacity: number, vw: number, vh: number) => {
      const base = Math.max(vw, vh) * 0.42;
      const small = base * 0.14;
      const big = ((Math.hypot(vw, vh) / 2) / APOTHEM_RATIO) * COVER_MARGIN;

      const grow = easeInOutSine(clamp(p, 0, 1));
      const size = lerp(small, big, grow);
      const rotation = lerp(-18, 54, grow);

      const on = opacity > 0.001;
      canvas.style.opacity = opacity.toFixed(3);
      setLive(on);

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

    // Com um diálogo modal aberto (menu mobile), a rolagem pertence ao diálogo:
    // a trava do prompt não pode engolir o gesto dentro do sheet.
    const hasModal = () => document.querySelector("dialog[open]") !== null;

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || hasModal()) return;
      if (animating) {
        event.preventDefault();
        return;
      }
      // Trava só o avanço: deltaY > 0 é rolar para baixo.
      if (locked && event.deltaY > 0) event.preventDefault();
    };

    const onTouchStart = (event: TouchEvent) => {
      touchStartY =
        event.touches.length === 1 ? event.touches[0].clientY : null;
    };

    const onTouchMove = (event: TouchEvent) => {
      if (hasModal()) return;
      if (animating) {
        event.preventDefault();
        return;
      }
      if (!locked || touchStartY === null) return;
      const y = event.touches[0]?.clientY ?? touchStartY;
      // Dedo subindo (y diminui) = rolar para baixo: bloqueado.
      if (y < touchStartY) event.preventDefault();
    };

    const onTouchEnd = () => {
      touchStartY = null;
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (!locked && !animating) return;
      if (hasModal()) return;
      const target = event.target as HTMLElement | null;
      if (
        (event.key === " " || event.key === "Enter") &&
        target?.closest("button, a")
      ) {
        return;
      }
      if (locked && event.key === "Tab") {
        // Enquanto o prompt está ativo, o foco não escapa para a página.
        event.preventDefault();
        buttonRef.current?.focus({ preventScroll: true });
        return;
      }
      if (animating) {
        // Durante o morph nenhuma tecla de rolagem mexe na página.
        if (BLOCK_KEYS.has(event.key)) event.preventDefault();
        return;
      }
      // Prompt ativo: só as teclas que descem ficam bloqueadas.
      if (event.key === " " && event.shiftKey) return;
      if (DOWN_KEYS.has(event.key)) event.preventDefault();
    };

    // Listeners não-passivos só existem enquanto o prompt ou o morph estão
    // ativos; em repouso a rolagem da página não paga esse custo.
    const attachBlockers = () => {
      if (blockersOn) return;
      blockersOn = true;
      window.addEventListener("wheel", onWheel, { passive: false });
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: false });
      window.addEventListener("touchend", onTouchEnd);
      window.addEventListener("touchcancel", onTouchEnd);
      document.addEventListener("keydown", onKeyDown);
    };

    const detachBlockers = () => {
      if (!blockersOn) return;
      blockersOn = false;
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      document.removeEventListener("keydown", onKeyDown);
      touchStartY = null;
    };

    const lock = (y: number) => {
      locked = true;
      lockedY = y;
      document.documentElement.classList.add("star-lock");
      jumpTo(y);
      prevScroll = y;
      attachBlockers();
      setPhase("prompt");
    };

    // Fecha o prompt quando o usuário volta para cima; o avanço segue bloqueado
    // só até ele subir, e volta a acionar se descer de novo ao fim do Sobre.
    const dismissPrompt = () => {
      if (!locked) return;
      locked = false;
      document.documentElement.classList.remove("star-lock");
      detachBlockers();
      setPhase("idle");
      prevScroll = window.scrollY;
    };

    const focusRevealedSection = () => {
      const title = document.querySelector<HTMLElement>("#post-title");
      if (!title) return;
      if (!title.hasAttribute("tabindex")) title.setAttribute("tabindex", "-1");
      title.focus({ preventScroll: true });
    };

    const runMorph = () => {
      if (phaseRef.current !== "prompt" || animating) return;
      const current = refreshGeometry();
      if (!current) return;
      const { vw, vh, endY } = current;
      animating = true;
      setPhase("morph");
      resizeCanvas(vw, vh);

      const t0 = performance.now();
      const switchAt = GROW_MS + HOLD_MS;
      const total = switchAt + FADE_MS;
      const enterMs = Math.min(160, GROW_MS);
      let switched = false;

      const tick = (now: number) => {
        frame = 0;
        const elapsed = now - t0;
        let p = 1;
        let opacity = 1;

        if (elapsed < GROW_MS) {
          p = elapsed / GROW_MS;
          opacity = easeInOutSine(clamp(elapsed / enterMs, 0, 1));
        } else if (elapsed < switchAt) {
          p = 1;
          opacity = 1;
        } else {
          if (!switched) {
            switched = true;
            // Troca o slide por baixo do amarelo opaco, sem rolagem visível.
            lockedY = endY;
            jumpTo(endY);
            prevScroll = endY;
          }
          const t = clamp((elapsed - switchAt) / FADE_MS, 0, 1);
          opacity = 1 - easeInOutSine(t);
        }

        draw(p, opacity, vw, vh);

        if (elapsed < total) {
          frame = requestAnimationFrame(tick);
        } else {
          draw(1, 0, vw, vh);
          animating = false;
          locked = false;
          done = true;
          document.documentElement.classList.remove("star-lock");
          detachBlockers();
          setPhase("idle");
          prevScroll = window.scrollY;
          // Leitor de tela e teclado caem no título da seção revelada.
          focusRevealedSection();
        }
      };

      frame = requestAnimationFrame(tick);
    };

    startRef.current = runMorph;

    const onScroll = () => {
      if (done) {
        prevScroll = window.scrollY;
        return;
      }
      if (animating) {
        if (Math.abs(window.scrollY - lockedY) > 0.5) jumpTo(lockedY);
        return;
      }
      if (locked) {
        const y = window.scrollY;
        if (y > lockedY + 0.5) {
          // Avanço para baixo continua bloqueado.
          jumpTo(lockedY);
          return;
        }
        if (y < lockedY - RELEASE_UP_PX) {
          // Subir é livre: o usuário voltou, o prompt se desfaz.
          dismissPrompt();
          prevScroll = window.scrollY;
          return;
        }
        prevScroll = y;
        return;
      }
      const scroll = window.scrollY;
      if (performance.now() > readyAt && performance.now() > skipUntil) {
        // Só relê a geometria perto do fim do Sobre; longe dele a medida
        // anterior continua válida (resize e mudanças de layout atualizam).
        if (!geo || scroll > geo.lockY - 2 * geo.vh) refreshGeometry();
        if (geo && geo.lockY > 0) {
          const target = geo.lockY;
          const crossed = scroll >= target - 1 && prevScroll < target - 1;
          // Saltos grandes (End, âncora) passam direto, sem travar no meio.
          if (crossed && scroll <= target + 80) {
            lock(target);
            return;
          }
        }
      }
      prevScroll = scroll;
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (animating) {
        if (target?.closest?.("a")) event.preventDefault();
        return;
      }
      const link = target?.closest?.('a[href^="#"]');
      if (!link) return;
      skipUntil = performance.now() + ANCHOR_SKIP_MS;
      if (locked) dismissPrompt();
    };

    const onResize = () => {
      const wasLocked = locked;
      const current = refreshGeometry();
      if (wasLocked && !animating && current) {
        // Recalcula o ponto de leitura do Sobre para o novo viewport.
        lockedY = clamp(
          current.lockY,
          0,
          Math.max(0, document.documentElement.scrollHeight - current.vh),
        );
        jumpTo(lockedY);
        prevScroll = lockedY;
      }
    };

    refreshGeometry();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("click", onClick, true);

    // Recarregar com o navegador restaurando a rolagem no ponto de leitura do
    // Sobre deve trazer o prompt de volta (sem exigir subir e descer de novo).
    // Se a rolagem restaurada já estiver além da janela do Sobre, não trava.
    const startupTimer = window.setTimeout(() => {
      if (done || locked || animating) return;
      const current = refreshGeometry();
      if (!current || current.lockY <= 0) return;
      const y = window.scrollY;
      if (y >= current.lockY - 1 && y <= current.lockY + 80) {
        lock(
          clamp(
            current.lockY,
            0,
            Math.max(0, document.documentElement.scrollHeight - current.vh),
          ),
        );
      }
    }, STARTUP_GRACE_MS + 250);

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (!locked && !animating) {
              refreshGeometry();
            } else if (locked && !animating) {
              onResize();
            }
          })
        : null;
    observer?.observe(wrap);
    const aboutEl = document.getElementById("sobre");
    const postEl = document.getElementById("pos");
    if (aboutEl) observer?.observe(aboutEl);
    if (postEl) observer?.observe(postEl);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("click", onClick, true);
      detachBlockers();
      window.clearTimeout(startupTimer);
      observer?.disconnect();
      if (frame) cancelAnimationFrame(frame);
      startRef.current = () => {};
      document.documentElement.classList.remove("star-live", "star-lock");
    };
  }, [reduced, setPhase]);

  // Ao aparecer o botão, leva o foco para ele: teclado continua com Enter.
  useEffect(() => {
    if (phase === "prompt") {
      buttonRef.current?.focus({ preventScroll: true });
    }
  }, [phase]);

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
    <>
      <div ref={wrapRef} className="star-transition" aria-hidden="true">
        <div className="star-overlay">
          <canvas ref={canvasRef} className="star-canvas" />
        </div>
      </div>
      {phase === "prompt" && (
        <button
          ref={buttonRef}
          type="button"
          className="star-continue"
          aria-label="Continuar para a pós-produção"
          onClick={() => startRef.current()}
        >
          Continuar
          <span className="star-continue-arrow" aria-hidden="true">
            →
          </span>
        </button>
      )}
    </>
  );
}
