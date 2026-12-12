import { nav, whatsappHref, whatsappIsLive } from "../content";
import { RegisterMark } from "./Marks";

export function Masthead() {
  return (
    <header className="masthead">
      <div className="masthead-inner">
        <a className="brand" href="#top" aria-label="Bia Videomaker — início">
          <RegisterMark className="brand-mark" />
          <span className="brand-name">Bia Videomaker</span>
        </a>

        <nav className="masthead-nav" aria-label="Seções">
          {nav.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <a
          className="masthead-cta"
          href={whatsappHref()}
          {...(whatsappIsLive
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
        >
          {whatsappIsLive ? "WhatsApp" : "Contato"}
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </header>
  );
}
