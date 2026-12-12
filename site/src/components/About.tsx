import { bio, facts, site } from "../content";
import { MotionSlot } from "./MotionSlot";
import { PortraitStack } from "./PortraitStack";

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
            {site.fullName}, {site.age}, {site.city}.
          </h2>

          {bio.map((paragraph, index) => (
            <p
              className={
                index === 0 ? "about-paragraph about-lede" : "about-paragraph"
              }
              key={paragraph}
              data-reveal
            >
              {paragraph}
            </p>
          ))}

          <a
            className="ig-link"
            href={site.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram da ${site.fullName}, ${site.instagram.handle} — abre em nova aba`}
            data-reveal
          >
            <span className="ig-label mono">Instagram</span>
            <span className="ig-handle">{site.instagram.handle}</span>
            <span className="ig-arrow" aria-hidden="true">
              ↗
            </span>
          </a>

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
