import { MotionSlot } from "./MotionSlot";
import { RegisterMark } from "./Marks";
import { ToolSlot } from "./tool/ToolSlot";

const tags = ["Decupagem", "Ritmo", "Cor", "Som"];

export function PostProduction() {
  return (
    <section className="post section" id="pos" aria-labelledby="post-title">
      <div className="post-grid">
        <div className="post-copy">
          <p className="eyebrow" data-reveal>
            Depois da câmera
          </p>
          <h2 className="section-title post-title" id="post-title" data-reveal>
            O filme ganha forma no corte.
          </h2>

          <p className="post-lede" data-reveal>
            Captar é metade do trabalho. A outra metade acontece na
            pós-produção: decupar, encontrar o ritmo, ajustar cor e som até o
            material virar o filme que você imaginou.
          </p>
          <p className="post-text" data-reveal>
            É aí que o trabalho da Bia se diferencia — não só no que foi
            gravado, mas no que foi escolhido, cortado e deixado de fora.
          </p>

          <ul className="post-tags" aria-label="Etapas da pós-produção" data-reveal>
            {tags.map((tag) => (
              <li key={tag} className="mono">
                {tag}
              </li>
            ))}
          </ul>
        </div>

        <MotionSlot
          id="post-tool"
          label="3D: iPhone 12 branco flutuando na diagonal"
          className="post-media"
        >
          <figure className="post-figure">
            <div className="tool-stage">
              <ToolSlot />
              <RegisterMark className="tool-stage-mark" />
            </div>
            <figcaption className="post-caption">
              <span className="mono">Ferramenta de trabalho</span>
              <strong>iPhone 12</strong>
              <span className="post-caption-note">
                Rushes, referências e o primeiro corte — sempre à mão.
              </span>
            </figcaption>
          </figure>
        </MotionSlot>
      </div>

      <p className="sr-only">
        Modelo 3D de um iPhone 12 branco, inclinado na diagonal, flutuando e
        girando lentamente. A tela mostra uma linha do tempo de edição com
        clipes, waveform e um playhead.
      </p>
    </section>
  );
}
