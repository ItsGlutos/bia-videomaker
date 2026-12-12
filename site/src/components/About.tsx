import { bio, facts } from "../content";
import { CropMarks } from "./Marks";
import { MotionSlot } from "./MotionSlot";

const photoModules = import.meta.glob<string>(
  "../assets/bia/*.{jpg,jpeg,png,webp}",
  { eager: true, query: "?url", import: "default" },
);

const photos = Object.keys(photoModules)
  .sort()
  .map((key) => photoModules[key]);

function PortraitStack() {
  if (photos.length === 0) {
    return (
      <div className="portrait-stack portrait-stack-empty" data-reveal>
        <figure className="portrait portrait-placeholder">
          <span className="portrait-monogram" aria-hidden="true">
            B
          </span>
          <figcaption className="mono">Retrato a caminho</figcaption>
        </figure>
        <CropMarks />
      </div>
    );
  }

  return (
    <div className="portrait-stack" data-reveal>
      {photos.slice(0, 3).map((src, index) => (
        <figure
          className={`portrait portrait-${index + 1}`}
          key={src}
        >
          <img
            src={src}
            alt={
              index === 0
                ? "Retrato de Bia, videomaker"
                : "Bia em um registro espontâneo"
            }
            loading="lazy"
            decoding="async"
          />
        </figure>
      ))}
      <CropMarks />
    </div>
  );
}

export function About() {
  return (
    <section className="about section" id="sobre" aria-labelledby="about-title">
      <div className="about-grid">
        <PortraitStack />

        <div className="about-copy">
          <p className="eyebrow" data-reveal>
            Sobre
          </p>
          <h2 className="section-title" id="about-title" data-reveal>
            Bia, 19, Cajamar.
          </h2>

          {bio.map((paragraph) => (
            <p className="about-paragraph" key={paragraph} data-reveal>
              {paragraph}
            </p>
          ))}

          <dl className="facts" data-reveal>
            {facts.map((fact) => (
              <div className="fact" key={fact.label}>
                <dt className="mono">{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <MotionSlot
        id="about-pull"
        label="Quebra de padrão: linha editorial em tamanho grande"
        className="about-break"
      >
        <p className="pull-line">
          Guardar o que passa<span aria-hidden="true">.</span>
        </p>
      </MotionSlot>
    </section>
  );
}
