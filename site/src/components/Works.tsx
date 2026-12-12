import { useEffect, useRef, useState, type KeyboardEvent } from "react";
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
            <button
              type="button"
              className="play"
              onClick={() => onPlay(work)}
              aria-label={`Assistir a ${work.title} — vídeo ainda não adicionado`}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
              </svg>
            </button>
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

function FilmReel({ active }: { active: number }) {
  return (
    <div className="roll-reel-wrap" aria-hidden="true">
      <span className="roll-reel">
        <svg viewBox="0 0 100 100" focusable="false">
          <circle
            cx="50"
            cy="50"
            r="47"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            opacity="0.45"
          />
          <circle
            cx="50"
            cy="50"
            r="36"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.3"
          />
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <line
              key={angle}
              x1="50"
              y1="15"
              x2="50"
              y2="28"
              transform={`rotate(${angle} 50 50)`}
              stroke="currentColor"
              strokeWidth="2"
              opacity="0.75"
            />
          ))}
          <circle cx="50" cy="50" r="7" fill="currentColor" />
          <circle cx="50" cy="50" r="3" fill="var(--ink)" />
        </svg>
      </span>
      <span className="roll-count mono">
        <span>{pad(active)}</span> / 03
      </span>
      <span className="roll-hint mono">role para desenrolar</span>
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

function WorksStack({ onPlay }: { onPlay: (work: Work) => void }) {
  const { formatOf, setFormat } = useFormats();

  return (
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
  );
}

export function Works() {
  const [playing, setPlaying] = useState<Work | null>(null);
  const reduced = usePrefersReducedMotion();
  const narrow = useMediaQuery("(max-width: 900px)");
  const stacked = reduced || narrow;

  useEffect(() => {
    const masthead = document.querySelector<HTMLElement>(".masthead");
    if (!masthead) return;
    const root = document.documentElement;
    const measure = () =>
      root.style.setProperty(
        "--mast-h",
        `${Math.round(masthead.getBoundingClientRect().height)}px`,
      );
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(masthead);
    return () => observer.disconnect();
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
          {stacked ? "03 provas · mídia de demonstração" : "03 tiragens · role para desenrolar"}
        </p>
      </header>

      {stacked ? <WorksStack onPlay={setPlaying} /> : <FilmRoll onPlay={setPlaying} />}

      <p className="works-foot mono" data-reveal>
        As imagens são estudos gráficos de demonstração e os resumos são textos
        de exemplo. Nenhum vídeo de cliente está publicado: o acervo real entra
        quando a Bia enviar.
      </p>

      <VideoDialog work={playing} onClose={() => setPlaying(null)} />
    </section>
  );
}
