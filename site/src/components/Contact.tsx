import { site, whatsappHref, whatsappIsLive } from "../content";
import { MotionSlot } from "./MotionSlot";
import { RegisterMark } from "./Marks";

export function Contact() {
  return (
    <section
      className="contact section"
      id="contato"
      aria-labelledby="contact-title"
    >
      <div className="contact-grid">
        <div className="contact-copy">
          <p className="eyebrow" data-reveal>
            Contato
          </p>
          <h2 className="contact-title" id="contact-title" data-reveal>
            Vamos
            <br />
            conversar?
          </h2>
          <p className="contact-lede" data-reveal>
            Me conta o que você quer filmar. Respondo direto, sem formulário e
            sem compromisso.
          </p>
        </div>

        <MotionSlot
          id="contact-panel"
          label="Elemento: bloco de contato"
          className="contact-panel"
        >
          {whatsappIsLive ? (
            <a
              className="wa-card"
              href={whatsappHref()}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="mono">WhatsApp</span>
              <span className="wa-title">Abrir a conversa</span>
              <span className="wa-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          ) : (
            <a
              className="wa-card wa-card-ig"
              href={site.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram da ${site.fullName}, ${site.instagram.handle} — abre em nova aba`}
            >
              <span className="mono">Instagram</span>
              <span className="wa-title">Abrir o Instagram</span>
              <span className="wa-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          )}

          <div className="contact-meta">
            <div>
              <p className="mono">Base</p>
              <p>
                {site.city} · {site.state}
              </p>
            </div>
            <div>
              <p className="mono">Formato</p>
              <p>16:9 · 1:1 · 9:16</p>
            </div>
          </div>
        </MotionSlot>
      </div>

      <footer className="site-footer">
        <div className="footer-brand">
          <RegisterMark className="footer-mark" />
          <span className="footer-name">Bia Videomaker</span>
          <span className="mono">Portfólio · {site.year}</span>
        </div>
        <p className="footer-note mono">
          Imagens de demonstração · sem clientes, preços ou provas inventadas
        </p>
        <a className="footer-top mono" href="#top">
          Voltar ao topo <span aria-hidden="true">↑</span>
        </a>
      </footer>
    </section>
  );
}
