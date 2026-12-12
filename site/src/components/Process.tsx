import { process } from "../content";
import { MotionSlot } from "./MotionSlot";
import { RegisterMark } from "./Marks";

function DailyDiagram() {
  return (
    <div className="diagram" aria-label="Uma diária de captação gera três formatos">
      <div className="diagram-source">
        <span className="mono">Uma diária</span>
        <span className="diagram-circle" aria-hidden="true" />
        <p>Captação, luz e som em um único dia.</p>
      </div>

      <svg
        className="diagram-arrows"
        viewBox="0 0 220 120"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M4 60h196" />
        <path d="M164 24c22 12 34 24 36 36-2 12-14 24-36 36" />
      </svg>

      <div className="diagram-outs">
        <figure className="diagram-out">
          <span className="diagram-frame diagram-frame-wide" aria-hidden="true" />
          <figcaption className="mono">
            16:9<span className="diagram-out-note"> · filme</span>
          </figcaption>
        </figure>
        <figure className="diagram-out">
          <span className="diagram-frame diagram-frame-square" aria-hidden="true" />
          <figcaption className="mono">
            1:1<span className="diagram-out-note"> · corte</span>
          </figcaption>
        </figure>
        <figure className="diagram-out">
          <span className="diagram-frame diagram-frame-vertical" aria-hidden="true" />
          <figcaption className="mono">
            9:16<span className="diagram-out-note"> · vertical</span>
          </figcaption>
        </figure>
      </div>

      <RegisterMark className="diagram-mark" />
    </div>
  );
}

export function Process() {
  return (
    <section
      className="process section"
      id="processo"
      aria-labelledby="process-title"
    >
      <header className="section-head">
        <div>
          <p className="eyebrow" data-reveal>
            Como funciona
          </p>
          <h2 className="section-title" id="process-title" data-reveal>
            Quatro passes
          </h2>
        </div>
        <p className="section-note mono" data-reveal>
          briefing · diária · tiragem · entrega
        </p>
      </header>

      <ol className="process-list">
        {process.map((item) => (
          <li className="process-step" key={item.step} data-reveal>
            <span className="process-number" aria-hidden="true">
              {item.step}
            </span>
            <h3 className="process-title">{item.title}</h3>
            <p>{item.text}</p>
          </li>
        ))}
      </ol>

      <MotionSlot
        id="process-diagram"
        label="Elemento de quebra: diagrama uma diária → três saídas"
        className="process-break"
      >
        <DailyDiagram />
      </MotionSlot>
    </section>
  );
}
