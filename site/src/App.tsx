import { useEffect } from "react";
import { usePrefersReducedMotion, useScrollReveal } from "./lib/hooks";
import { Masthead } from "./components/Masthead";
import { Opening } from "./components/Opening";
import { Works } from "./components/Works";
import { Process } from "./components/Process";
import { About } from "./components/About";
import { PostProduction } from "./components/PostProduction";
import { Contact } from "./components/Contact";

export default function App() {
  const reduced = usePrefersReducedMotion();
  useScrollReveal(!reduced);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("slots") === "1") {
      document.documentElement.dataset.slots = "1";
    }
  }, []);

  return (
    <>
      <a className="skip-link" href="#trabalhos">
        Ir para os trabalhos
      </a>
      <Masthead />
      <main>
        <Opening />
        <About />
        <PostProduction />
        <Works />
        <Process />
        <Contact />
      </main>
    </>
  );
}
