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
      <a className="skip-link" href="#trabalhos">
        Ir para os trabalhos
      </a>
      <Masthead />
      <MobileDock />
      <main>
        <Opening />
        {narrow ? (
          <>
            <Works />
            <About />
            <PostProduction />
          </>
        ) : (
          <>
            <About />
            <PostProduction />
            <Works />
          </>
        )}
        <Process />
        <Contact />
      </main>
    </>
  );
}
