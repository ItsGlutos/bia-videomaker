import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { asset, formats, works, type Format, type Work } from "../content";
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

function FormatSwitch({
  workId,
  value,
  onChange,
}: {
  workId: string;
  value: Format;
  onChange: (format: Format) => void;
}) {
  const panelId = `${workId}-still`;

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
      aria-label={`Formato de ${workId}`}
      onKeyDown={onKeyDown}
    >
      {formats.map((format) => (
        <button
          key={format}
          type="button"
          role="tab"
          id={`${workId}-tab-${formatKey[format]}`}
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
            Este quadro é uma demonstração de layout. Quando a Bia enviar o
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

function WorkPlate({
  work,
  index,
  onPlay,
}: {
  work: Work;
  index: number;
  onPlay: (work: Work) => void;
}) {
  const [format, setFormat] = useState<Format>("16:9");
  const layout = index === 1 ? "plate-reverse" : index === 2 ? "plate-wide" : "";

  return (
    <article className={`plate ${layout}`}>
      <div className="plate-media" data-reveal>
        <div
          className="still"
          id={`${work.id}-still`}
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

      <div className="plate-info">
        <div className="plate-head" data-reveal>
          <span className="plate-number mono">
            Tiragem {String(index + 1).padStart(2, "0")}
          </span>
          <span className="plate-folio mono">
            {work.demo ? "prova · aguardando acervo" : "trabalho"}
          </span>
        </div>
        <h3 className="plate-title" data-reveal>
          {work.title}
        </h3>
        <p className="plate-line" data-reveal>
          {work.line}
        </p>
        <div className="plate-controls" data-reveal>
          <FormatSwitch workId={work.id} value={format} onChange={setFormat} />
          <span className="plate-format-note mono">
            {format === "16:9"
              ? "filme"
              : format === "1:1"
                ? "corte"
                : "vertical"}
          </span>
        </div>
      </div>
    </article>
  );
}

export function Works() {
  const [playing, setPlaying] = useState<Work | null>(null);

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
          03 provas · mídia de demonstração
        </p>
      </header>

      <div className="plates">
        {works.map((work, index) => (
          <WorkPlate
            key={work.id}
            work={work}
            index={index}
            onPlay={setPlaying}
          />
        ))}
      </div>

      <p className="works-foot mono" data-reveal>
        Os estudos acima são composições gráficas de demonstração — não são
        trabalhos de clientes. O acervo real entra quando a Bia enviar.
      </p>

      <VideoDialog work={playing} onClose={() => setPlaying(null)} />
    </section>
  );
}
