import { useEffect, useRef, useState } from "react";
import { contactHref, contactLabel, nav, site } from "../content";

/* Ordem mobile: o trabalho vem primeiro, acompanhando a ordem das seções. */
const MOBILE_ORDER = ["#trabalhos", "#sobre", "#pos", "#processo", "#contato"];

const menuItems = MOBILE_ORDER.flatMap((href) => {
  const item = nav.find((entry) => entry.href === href);
  return item ? [item] : [];
});

export function MobileDock() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  const openMenu = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setOpen(true);
  };

  const closeMenu = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    setOpen(false);
  };

  return (
    <>
      <nav className="mobile-dock" aria-label="Navegação rápida">
        <a className="dock-link" href="#trabalhos">
          Trabalhos
        </a>
        <button
          type="button"
          className="dock-link dock-link-menu"
          onClick={openMenu}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-controls="mobile-menu"
        >
          Menu
        </button>
        <a
          className="dock-link dock-link-cta"
          href={contactHref()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${contactLabel()} — abre em nova aba`}
        >
          Falar
          <span aria-hidden="true">↗</span>
        </a>
      </nav>

      <dialog
        ref={dialogRef}
        id="mobile-menu"
        className="dock-menu"
        aria-labelledby="dock-menu-title"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === dialogRef.current) closeMenu();
        }}
      >
        <div className="dock-menu-body">
          <header className="dock-menu-head">
            <span className="mono" id="dock-menu-title">
              Seções
            </span>
            <button
              type="button"
              className="dialog-close"
              onClick={closeMenu}
              aria-label="Fechar menu"
            >
              ×
            </button>
          </header>

          <nav className="dock-menu-nav" aria-label="Seções do site">
            {menuItems.map((item, index) => (
              <a key={item.href} href={item.href} onClick={closeMenu}>
                <span className="mono">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{item.label}</span>
                <span className="dock-menu-arrow" aria-hidden="true">
                  ↓
                </span>
              </a>
            ))}
          </nav>

          <footer className="dock-menu-foot">
            <a
              href={site.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {site.instagram.handle}
              <span aria-hidden="true"> ↗</span>
            </a>
            <span className="mono">
              {site.city} · {site.state}
            </span>
          </footer>
        </div>
      </dialog>
    </>
  );
}
