import { useEffect } from "react";
import {
  useMediaQuery,
  usePrefersReducedMotion,
  useScrollReveal,
} from "./lib/hooks";
import { Masthead } from "./components/Masthead";
import { MobileDock } from "./components/MobileDock";
import { Opening } from "./components/Opening";
import { Works } from "./components/Works";
import { Process } from "./components/Process";
import { About } from "./components/About";
import { StarTransition } from "./components/StarTransition";
import { PostProduction } from "./components/PostProduction";
import { Contact } from "./components/Contact";

export default function App() {
  const reduced = usePrefersReducedMotion();
  const narrow = useMediaQuery("(max-width: 760px)");
  useScrollReveal(!reduced, narrow);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("slots") === "1") {
      document.documentElement.dataset.slots = "1";
    }
  }, []);

  return (
    <>
      <a className="skip-link" href="#sobre">
        Ir para o conteúdo
      </a>
      <Masthead />
      <MobileDock />
      <main>
        <Opening />
        <About />
        <StarTransition />
        <PostProduction />
        <Works />
        <Process />
        <Contact />
      </main>
    </>
  );
}
