import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { asset, formats, works, type Format, type Work } from "../content";
import {
  useFilmRoll,
  useMediaQuery,
  usePrefersReducedMotion,
} from "../lib/hooks";
import { CropMarks, RegisterMark } from "./Marks";

const ratio: Record<Format, string> = {
  "16:9": "16 / 9",
  "1:1": "1 / 1",
  "9:16": "9 / 16",
};

const formatKey: Record<Format, string> = {
  "16:9": "wide",
  "1:1": "square",
  "9:16": "vertical",
};

const formatNote: Record<Format, string> = {
  "16:9": "filme",
  "1:1": "corte",
  "9:16": "vertical",
};

function pad(index: number) {
  return String(index + 1).padStart(2, "0");
}

/** Quebra as três saídas em estado próprio para cada tiragem. */
function useFormats() {
  const [byWork, setByWork] = useState<Record<string, Format>>({});
  const formatOf = (work: Work) => byWork[work.id] ?? "16:9";
  const setFormat = (work: Work, format: Format) =>
    setByWork((previous) => ({ ...previous, [work.id]: format }));
  return { formatOf, setFormat };
}

function FormatSwitch({
  work,
  value,
  onChange,
}: {
  work: Work;
  value: Format;
  onChange: (format: Format) => void;
}) {
  const panelId = `${work.id}-still`;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = formats.indexOf(value);
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (index + 1) % formats.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (index - 1 + formats.length) % formats.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = formats.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    onChange(formats[next]);
    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>(
      '[role="tab"]',
    );
    buttons[next]?.focus();
  };

  return (
    <div
      className="format-switch"
      role="tablist"
      aria-label={`Formato de ${work.title}`}
      onKeyDown={onKeyDown}
    >
      {formats.map((format) => (
        <button
          key={format}
          type="button"
          role="tab"
          id={`${work.id}-tab-${formatKey[format]}`}
          aria-controls={panelId}
          aria-selected={value === format}
          tabIndex={value === format ? 0 : -1}
          className="format-tab mono"
          onClick={() => onChange(format)}
        >
          {format}
        </button>
      ))}
    </div>
  );
}

function VideoDialog({
  work,
  onClose,
}: {
  work: Work | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (work && !dialog.open) dialog.showModal();
    if (!work && dialog.open) dialog.close();
  }, [work]);

  return (
    <dialog
      ref={ref}
      className="video-dialog"
      aria-labelledby="video-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
    >
      {work ? (
        <div className="video-dialog-body">
          <div className="video-dialog-head">
            <p className="mono">Tiragem · {work.title}</p>
            <button
              type="button"
              className="dialog-close"
              onClick={onClose}
              aria-label="Fechar"
            >
              ×
            </button>
          </div>
          <div className="video-dialog-screen" aria-hidden="true">
            <img src={asset(work.still)} alt="" />
            <RegisterMark className="video-dialog-mark" />
          </div>
          <h2 id="video-dialog-title">O vídeo ainda não foi adicionado.</h2>
          <p>
            Este quadro é um estudo de demonstração. Quando a Bia enviar o
            acervo real, o filme entra aqui — com som, legenda e os três
            formatos.
          </p>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Entendi
          </button>
        </div>
      ) : null}
    </dialog>
  );
}

function WorkDetail({
  work,
  index,
  format,
  onFormat,
  onPlay,
}: {
  work: Work;
  index: number;
  format: Format;
  onFormat: (format: Format) => void;
  onPlay: (work: Work) => void;
}) {
  const panelId = `${work.id}-still`;

  return (
    <div className="work-detail-body">
      <div className="work-media">
        <div className="work-media-bar">
          <FormatSwitch work={work} value={format} onChange={onFormat} />
          <span className="work-format-note mono">{formatNote[format]}</span>
        </div>

        <div className="work-stage">
          <div
            className="still"
            id={panelId}
            data-format={format}
            role="tabpanel"
            aria-labelledby={`${work.id}-tab-${formatKey[format]}`}
            style={{ aspectRatio: ratio[format] }}
          >
            <img
              className={`still-img still-${formatKey[format]}`}
              src={asset(work.still)}
              alt={work.alt}
              loading="lazy"
              decoding="async"
            />
            <CropMarks />
            <span className="still-badge mono">
              {work.demo ? "Demonstração" : "Trabalho"}
            </span>
            <span className="still-demo mono">imagem de demonstração</span>
            {work.demo ? null : (
              <button
                type="button"
                className="play"
                onClick={() => onPlay(work)}
                aria-label={`Assistir a ${work.title}`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="work-copy">
        <p className="work-kicker mono">
          Tiragem {pad(index)} · {work.kind}
        </p>
        <h3 className="work-title" id={`${work.id}-title`}>
          {work.title}
        </h3>
        <p className="work-line">{work.line}</p>

        <dl className="work-notes">
          {work.notes.map((note) => (
            <div key={note.label}>
              <dt className="mono">{note.label}</dt>
              <dd>{note.value}</dd>
            </div>
          ))}
        </dl>

        <p className="work-sample mono">
          resumo de exemplo · aguardando acervo
        </p>
      </div>
    </div>
  );
}

/** Desenho do carretel: aro metálico, filme enrolado e perfurações. */
function ReelArt({ compact = false }: { compact?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const metal = `reel-metal-${uid}`;
  const film = `reel-film-${uid}`;
  const brass = `reel-brass-${uid}`;
  const sheen = `reel-sheen-${uid}`;
  const perfCount = compact ? 20 : 28;

  return (
    <svg
      className="reel-art"
      viewBox="0 0 200 200"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={metal} cx="38%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#756252" />
          <stop offset="46%" stopColor="#40342b" />
          <stop offset="100%" stopColor="#191210" />
        </radialGradient>
        <radialGradient id={film} cx="50%" cy="42%" r="58%">
          <stop offset="0%" stopColor="#832b3d" />
          <stop offset="62%" stopColor="#521a28" />
          <stop offset="100%" stopColor="#260b12" />
        </radialGradient>
        <linearGradient id={brass} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f5cf4e" />
          <stop offset="0.5" stopColor="#e8b008" />
          <stop offset="1" stopColor="#a27305" />
        </linearGradient>
        <linearGradient id={sheen} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fffdf8" stopOpacity="0.55" />
          <stop offset="0.55" stopColor="#fffdf8" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* filme enrolado */}
      <circle cx="100" cy="100" r="87" fill={`url(#${film})`} />
      <ellipse
        cx="66"
        cy="52"
        rx="34"
        ry="17"
        fill="#f4ebdd"
        opacity="0.05"
        transform="rotate(-32 66 52)"
      />
      <g fill="none" strokeLinecap="round">
        <circle cx="100" cy="100" r="83" stroke="#a6374c" strokeWidth="1.2" opacity="0.35" />
        <circle cx="100" cy="100" r="78" stroke="#3d131e" strokeWidth="2" opacity="0.6" />
        <circle cx="100" cy="100" r="73" stroke="#832b3d" strokeWidth="1.2" opacity="0.45" />
        <circle cx="100" cy="100" r="59" stroke="#6b2333" strokeWidth="1.4" opacity="0.5" />
        <circle cx="100" cy="100" r="53" stroke="#3d131e" strokeWidth="2" opacity="0.55" />
        <circle cx="100" cy="100" r="46" stroke="#832b3d" strokeWidth="1.2" opacity="0.4" />
        <circle cx="100" cy="100" r="39" stroke="#3d131e" strokeWidth="1.8" opacity="0.5" />
      </g>

      {/* perfurações do filme */}
      <g fill="#f4ebdd" opacity="0.56">
        {Array.from({ length: perfCount }, (_, index) => (
          <rect
            key={index}
            x="97.9"
            y="14.5"
            width="4.2"
            height="6.4"
            rx="1.1"
            transform={`rotate(${(index * 360) / perfCount} 100 100)`}
          />
        ))}
      </g>

      {/* aro metálico externo */}
      <circle
        cx="100"
        cy="100"
        r="91.5"
        fill="none"
        stroke={`url(#${metal})`}
        strokeWidth="9.5"
      />
      <circle cx="100" cy="100" r="96" fill="none" stroke="#120d0b" strokeWidth="1.4" opacity="0.7" />
      <circle cx="100" cy="100" r="86.6" fill="none" stroke="#94806c" strokeWidth="0.8" opacity="0.35" />
      <circle
        cx="100"
        cy="100"
        r="91.5"
        fill="none"
        stroke={`url(#${sheen})`}
        strokeWidth="2"
        opacity="0.65"
      />

      {/* placa lateral */}
      <circle
        cx="100"
        cy="100"
        r="69"
        fill="none"
        stroke={`url(#${metal})`}
        strokeWidth="8.5"
      />
      <circle cx="100" cy="100" r="73.4" fill="none" stroke="#120d0b" strokeWidth="1" opacity="0.8" />
      <circle cx="100" cy="100" r="64.4" fill="none" stroke="#94806c" strokeWidth="0.7" opacity="0.3" />
      {[0, 120, 240].map((angle) => (
        <path
          key={angle}
          d="M96 30 Q100 26 104 30 L103 73 Q100 76 97 73 Z"
          fill={`url(#${metal})`}
          stroke="#120d0b"
          strokeWidth="1.2"
          transform={`rotate(${angle} 100 100)`}
        />
      ))}

      {/* cubo e eixo */}
      <circle
        cx="100"
        cy="100"
        r="23.5"
        fill={`url(#${metal})`}
        stroke="#120d0b"
        strokeWidth="1.2"
      />
      <circle cx="100" cy="100" r="18.5" fill="none" stroke="#94806c" strokeWidth="0.9" opacity="0.35" />
      <circle
        cx="100"
        cy="100"
        r="12.5"
        fill={`url(#${brass})`}
        stroke="#563c02"
        strokeWidth="1"
      />
      <circle cx="100" cy="100" r="4.6" fill="#191210" />
      <circle cx="100" cy="100" r="2" fill="#f4ebdd" opacity="0.4" />
      <path
        d="M84 91 A18 18 0 0 1 95 83"
        fill="none"
        stroke="#f4ebdd"
        strokeWidth="1.4"
        opacity="0.28"
        strokeLinecap="round"
      />

      {/* marca de giro e rebites (somem na versão compacta) */}
      {!compact ? (
        <g>
          <circle
            cx="100"
            cy="100"
            r="89"
            fill="none"
            stroke="#120d0b"
            strokeWidth="4"
            strokeDasharray="2 10"
            opacity="0.4"
          />
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <circle
              key={angle}
              cx="100"
              cy="8.5"
              r="2.1"
              fill="#f4ebdd"
              opacity="0.45"
              transform={`rotate(${angle} 100 100)`}
            />
          ))}
        </g>
      ) : null}
      <g transform="rotate(38 100 100)">
        <rect
          x="97.6"
          y="3.2"
          width="4.8"
          height="11"
          rx="1.2"
          fill={`url(#${brass})`}
        />
      </g>
    </svg>
  );
}

/** Cauda curta de filme saindo do carretel, com perfurações. */
function ReelTail() {
  return (
    <svg
      className="reel-tail"
      viewBox="0 0 150 70"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="reel-tail-film" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a4a3d" />
          <stop offset="0.52" stopColor="#2a211b" />
          <stop offset="1" stopColor="#40342b" />
        </linearGradient>
      </defs>
      <g transform="rotate(6 75 35)">
        <rect
          x="-4"
          y="19"
          width="148"
          height="30"
          rx="2"
          fill="url(#reel-tail-film)"
          stroke="#120d0b"
          strokeWidth="1"
        />
        <rect x="-4" y="19.7" width="148" height="1.2" fill="#94806c" opacity="0.42" />
        <path d="M-4 34 H144" stroke="#6b2333" strokeWidth="1" opacity="0.45" />
        <g fill="#f4ebdd" opacity="0.5">
          {Array.from({ length: 8 }, (_, index) => (
            <g key={index}>
              <rect x={5 + index * 18} y="21.8" width="4.2" height="6.2" rx="1" />
              <rect x={5 + index * 18} y="40" width="4.2" height="6.2" rx="1" />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}

function FilmReel({ active }: { active: number }) {
  const kickRef = useRef<HTMLSpanElement>(null);
  const kickAnimation = useRef<Animation | null>(null);
  const previousActive = useRef(active);

  useEffect(() => {
    const previous = previousActive.current;
    previousActive.current = active;
    if (active <= previous) return;

    const element = kickRef.current;
    if (!element) return;

    const computed = getComputedStyle(element).transform;
    const matrix =
      computed === "none"
        ? new DOMMatrixReadOnly()
        : new DOMMatrixReadOnly(computed);
    const angle = (Math.atan2(matrix.b, matrix.a) * 180) / Math.PI;
    const step = Math.min(2, active - previous) * 52;

    kickAnimation.current?.cancel();
    const animation = element.animate(
      [
        { transform: `rotate(${angle}deg)` },
        { transform: `rotate(${angle + step}deg)` },
      ],
      {
        duration: 520,
        easing: "cubic-bezier(0.16, 0.84, 0.24, 1)",
        fill: "forwards",
      },
    );
    kickAnimation.current = animation;
  }, [active]);

  useEffect(
    () => () => {
      kickAnimation.current?.cancel();
    },
    [],
  );

  return (
    <div className="roll-reel-wrap" aria-hidden="true">
      <span className="roll-reel">
        <ReelTail />
        <span className="reel-drift">
          <span className="reel-kick" ref={kickRef}>
            <span className="reel-scroll">
              <ReelArt />
            </span>
          </span>
        </span>
      </span>
      <span className="roll-reel-meta">
        <span className="roll-count mono">
          <span>{pad(active)}</span> / 03
        </span>
        <span className="roll-hint mono">role para desenrolar</span>
      </span>
    </div>
  );
}

function FilmRoll({ onPlay }: { onPlay: (work: Work) => void }) {
  const { ref, active } = useFilmRoll<HTMLDivElement>(works.length);
  const { formatOf, setFormat } = useFormats();
  const work = works[active];
  const format = formatOf(work);

  const goTo = (index: number) => {
    const el = ref.current;
    if (!el) return;
    const travel = Math.max(0, el.offsetHeight - window.innerHeight);
    const top = el.getBoundingClientRect().top + window.scrollY;
    const p = index === 0 ? 0 : index === 1 ? 0.5 : 0.9;
    window.scrollTo({ top: top + travel * p, behavior: "smooth" });
  };

  return (
    <div className="works-roll" ref={ref}>
      <div className="roll-stick">
        <div className="roll-strip">
          <div className="roll-band">
            <FilmReel active={active} />
            <div className="roll-track" role="group" aria-label="Rolo de tiragens">
              {works.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className="roll-frame"
                  aria-current={index === active ? "step" : undefined}
                  data-passed={index < active || undefined}
                  aria-label={`Ver tiragem ${pad(index)}: ${item.title}`}
                  onClick={() => goTo(index)}
                >
                  <span className="roll-frame-img">
                    <img src={asset(item.still)} alt="" loading="lazy" />
                  </span>
                  <span className="roll-frame-label">
                    <span className="mono">{pad(index)}</span>
                    <strong>{item.title}</strong>
                  </span>
                </button>
              ))}
            </div>
            <span className="roll-shade" aria-hidden="true" />
          </div>
        </div>

        <div className="roll-detail" key={work.id}>
          <WorkDetail
            work={work}
            index={active}
            format={format}
            onFormat={(next) => setFormat(work, next)}
            onPlay={onPlay}
          />
        </div>

        <div className="roll-meter" aria-hidden="true">
          <span />
        </div>
      </div>
    </div>
  );
}

function StackLeader({ still }: { still: boolean }) {
  return (
    <div
      className={`stack-leader${still ? " is-still" : ""}`}
      aria-hidden="true"
    >
      <span className="stack-leader-reel">
        <span className="stack-reel-spin">
          <ReelArt compact />
        </span>
      </span>
      <span className="stack-leader-strip" />
    </div>
  );
}

function WorksStack({
  onPlay,
  still,
}: {
  onPlay: (work: Work) => void;
  still: boolean;
}) {
  const { formatOf, setFormat } = useFormats();

  return (
    <div className="works-stack-wrap">
      <StackLeader still={still} />
      <div className="works-stack">
        {works.map((work, index) => (
          <article
            className="work-card"
            key={work.id}
            aria-labelledby={`${work.id}-title`}
          >
            <div className="work-card-band" aria-hidden="true">
              <span className="mono">Tiragem {pad(index)}</span>
              <strong>{work.title}</strong>
              <span className="work-card-rule" />
              <span className="mono">prova</span>
            </div>
            <WorkDetail
              work={work}
              index={index}
              format={formatOf(work)}
              onFormat={(next) => setFormat(work, next)}
              onPlay={onPlay}
            />
          </article>
        ))}
      </div>
    </div>
  );
}

/**
 * Seletor mobile: a fita é o próprio menu. Cada quadro leva a uma tiragem;
 * o carretel viaja até ficar centralizado sobre o quadro ativo, a janela
 * dourada acompanha e o carretel gira no mesmo sentido.
 */
function WorksReel({ onPlay }: { onPlay: (work: Work) => void }) {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectorRef = useRef<HTMLDivElement>(null);
  const { formatOf, setFormat } = useFormats();
  const work = works[active];
  const format = formatOf(work);

  // O carretel não usa porcentagem fixa: mede o centro real do quadro ativo
  // e desloca por transform, o que continua barato no compositor.
  useLayoutEffect(() => {
    const selector = selectorRef.current;
    const tab = tabRefs.current[active];
    if (!selector || !tab) return;

    const place = () => {
      const box = selector.getBoundingClientRect();
      const frame = tab.getBoundingClientRect();
      const art = selector.querySelector<HTMLElement>(".reel-selector-art");
      const half = (art?.offsetWidth ?? 56) / 2;
      selector.style.setProperty(
        "--reel-x",
        `${frame.left + frame.width / 2 - box.left - half}px`,
      );
    };

    place();
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(place)
        : null;
    observer?.observe(selector);
    window.addEventListener("resize", place);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [active]);

  const select = (next: number) => {
    if (next === active) return;
    setDirection(next > active ? "forward" : "back");
    setActive(next);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let next = active;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = Math.min(works.length - 1, active + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = Math.max(0, active - 1);
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = works.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    select(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="works-reel">
      <div className="reel-selector" ref={selectorRef}>
        <span className="reel-selector-art" aria-hidden="true">
          <span
            className="reel-index-spin"
            style={{ transform: `rotate(${active * 132}deg)` }}
          >
            <ReelArt compact />
          </span>
        </span>

        <div
          className="reel-tape"
          role="tablist"
          aria-label="Tiragens"
          onKeyDown={onKeyDown}
          style={{ "--reel-pos": active } as CSSProperties}
        >
          <span className="reel-gate" aria-hidden="true" />
          <div className="reel-tape-track">
            {works.map((item, index) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`reel-tab-${item.id}`}
                aria-selected={index === active}
                aria-controls="works-reel-panel"
                tabIndex={index === active ? 0 : -1}
                className="reel-frame"
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                onClick={() => select(index)}
              >
                <span className="reel-frame-index mono" aria-hidden="true">
                  {pad(index)}
                </span>
                <span className="reel-frame-name">{item.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        className="reel-detail"
        id="works-reel-panel"
        role="tabpanel"
        aria-labelledby={`reel-tab-${work.id}`}
      >
        <div className="reel-detail-inner" key={work.id} data-dir={direction}>
          <WorkDetail
            work={work}
            index={active}
            format={format}
            onFormat={(next) => setFormat(work, next)}
            onPlay={onPlay}
          />
        </div>
      </div>
    </div>
  );
}

export function Works() {
  const [playing, setPlaying] = useState<Work | null>(null);
  const reduced = usePrefersReducedMotion();
  const narrow = useMediaQuery("(max-width: 900px)");
  const note = narrow
    ? "03 provas · toque para trocar"
    : reduced
      ? "03 provas · mídia de demonstração"
      : "03 tiragens · role para desenrolar";

  useEffect(() => {
    const root = document.documentElement;
    const masthead = document.querySelector<HTMLElement>(".masthead");

    const measure = () => {
      if (masthead) {
        root.style.setProperty(
          "--mast-h",
          `${Math.round(masthead.getBoundingClientRect().height)}px`,
        );
      }
      root.style.setProperty(
        "--sbw",
        `${Math.max(0, window.innerWidth - root.clientWidth)}px`,
      );
    };

    measure();
    const observer =
      masthead && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(measure)
        : null;
    observer?.observe(masthead as HTMLElement);
    window.addEventListener("resize", measure);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <section className="works section" id="trabalhos" aria-labelledby="works-title">
      <header className="section-head">
        <div>
          <p className="eyebrow" data-reveal>
            Provas impressas
          </p>
          <h2 className="section-title" id="works-title" data-reveal>
            Tiragens
          </h2>
        </div>
        <p className="section-note mono" data-reveal>
          {note}
        </p>
      </header>

      {narrow ? (
        <WorksReel onPlay={setPlaying} />
      ) : reduced ? (
        <WorksStack onPlay={setPlaying} still />
      ) : (
        <FilmRoll onPlay={setPlaying} />
      )}

      <p className="works-foot mono" data-reveal>
        As imagens são estudos gráficos de demonstração e os resumos são textos
        de exemplo. Nenhum vídeo de cliente está publicado: o acervo real entra
        quando a Bia enviar.
      </p>

      <VideoDialog work={playing} onClose={() => setPlaying(null)} />
    </section>
  );
}
