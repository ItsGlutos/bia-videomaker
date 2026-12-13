import { useInView, usePrefersReducedMotion } from "../lib/hooks";
import {
  asset,
  contactHref,
  contactLabel,
  site,
} from "../content";
import BlurText from "./BlurText/BlurText";
import { MotionSlot } from "./MotionSlot";
import { RegisterMark } from "./Marks";

function ThreePasses() {
  const reduced = usePrefersReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>({
    threshold: 0.25,
    rootMargin: "0px 0px -10% 0px",
  });
  const latched = reduced || inView;

  return (
    <div
      ref={ref}
      className={`passes${latched ? " is-latched" : ""}`}
      aria-label="O mesmo material em três formatos: 16:9, 1:1 e 9:16"
    >
      <figure className="pass pass-film">
        <img src={asset("/stills/estudo-02.svg")} alt="" loading="eager" />
        <figcaption>16:9</figcaption>
      </figure>
      <figure className="pass pass-square">
        <img src={asset("/stills/estudo-01.svg")} alt="" loading="eager" />
        <figcaption>1:1</figcaption>
      </figure>
      <figure className="pass pass-vertical">
        <img src={asset("/stills/estudo-03.svg")} alt="" loading="eager" />
        <figcaption>9:16</figcaption>
      </figure>
      <span className="passes-reg passes-reg-a" aria-hidden="true" />
      <span className="passes-reg passes-reg-b" aria-hidden="true" />
    </div>
  );
}

export function Opening() {
  return (
    <section className="opening" id="top" aria-labelledby="opening-title">
      <div className="sheet">
        <header className="sheet-meta" data-reveal>
          <span className="mono">Portfólio · {site.year}</span>
          <span className="mono">
            {site.city} · {site.state}
          </span>
          <span className="mono sheet-meta-edition">Edição 01</span>
        </header>

        <div className="opening-grid">
          <div className="opening-type">
            <p className="eyebrow" data-reveal>
              Videomaker
            </p>
            <h1 className="wordmark" id="opening-title" data-reveal>
              <span className="wordmark-line">Bia</span>
              <span className="wordmark-line wordmark-outline">Videomaker</span>
            </h1>

            <BlurText
              text={site.offer}
              className="offer"
              animateBy="words"
              effect="focus"
              trigger="load"
              delay={100}
              stepDuration={0.58}
              blur={6}
              staggerFrom="start"
            />
            <p className="offer-note" data-reveal>
              {site.offerNote}
            </p>

            <div className="opening-actions" data-reveal>
              <a
                className="btn btn-primary"
                href={contactHref()}
                target="_blank"
                rel="noopener noreferrer"
              >
                {contactLabel()}
                <span aria-hidden="true">↗</span>
              </a>
              <a className="link-plain" href="#trabalhos">
                Ver as tiragens
              </a>
            </div>
          </div>

          <MotionSlot id="hero-passes" label="Animação: passes encaixando" className="opening-passes">
            <ThreePasses />
          </MotionSlot>
        </div>

        <footer className="sheet-foot">
          <RegisterMark className="sheet-foot-mark" />
          <span className="mono">Um material gravado · três saídas</span>
          <a className="sheet-scroll mono" href="#trabalhos">
            Role <span aria-hidden="true">↓</span>
          </a>
        </footer>
      </div>
    </section>
  );
}
