import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useMediaQuery } from "../../lib/hooks";

const ToolStage = lazy(() => import("./ToolStage"));

function ToolFallback() {
  return (
    <div className="tool-fallback" aria-hidden="true">
      <svg viewBox="0 0 260 420" className="tool-fallback-svg">
        <g transform="rotate(-13 130 210)">
          <rect
            x="78"
            y="34"
            width="104"
            height="352"
            rx="20"
            fill="#f4f1ea"
            stroke="#d8d1c4"
            strokeWidth="2"
          />
          <rect x="86" y="42" width="88" height="336" rx="13" fill="#171310" />
          <rect x="96" y="118" width="68" height="46" rx="4" fill="#832b3d" opacity="0.9" />
          <rect x="96" y="206" width="54" height="18" rx="3" fill="#e8b008" />
          <rect x="96" y="232" width="68" height="10" rx="2" fill="#f4ebdd" opacity="0.5" />
          <rect x="96" y="248" width="40" height="10" rx="2" fill="#f4ebdd" opacity="0.3" />
          <rect x="140" y="206" width="24" height="44" rx="3" fill="#e8b008" opacity="0.7" />
          <rect x="96" y="286" width="68" height="8" rx="2" fill="#dc8a97" opacity="0.6" />
          <rect x="96" y="300" width="52" height="8" rx="2" fill="#dc8a97" opacity="0.4" />
        </g>
      </svg>
    </div>
  );
}

type BoundaryState = { failed: boolean };

class ToolBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { failed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.warn("[ToolStage] 3D indisponível, usando fallback.", error);
  }

  render() {
    return this.state.failed ? <ToolFallback /> : this.props.children;
  }
}

export function ToolSlot() {
  const ref = useRef<HTMLDivElement>(null);
  const narrow = useMediaQuery("(max-width: 900px)");
  const coarse = useMediaQuery("(pointer: coarse)");
  const manual = narrow || coarse;
  const [requested, setRequested] = useState(false);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (manual || !el) return;
    if (typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "240px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [manual]);

  const show = requested || (!manual && near);

  return (
    <div className="tool-slot" ref={ref}>
      {show ? (
        <ToolBoundary>
          <Suspense fallback={<ToolFallback />}>
            <ToolStage />
          </Suspense>
        </ToolBoundary>
      ) : (
        <ToolFallback />
      )}
      {manual && !show ? (
        <button
          type="button"
          className="tool-reveal"
          onClick={() => setRequested(true)}
        >
          Ver em 3D
          <span aria-hidden="true">↗</span>
        </button>
      ) : null}
    </div>
  );
}
