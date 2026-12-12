import { Component, Suspense, lazy, type ReactNode } from "react";

const ToolStage = lazy(() => import("./ToolStage"));

function ToolFallback() {
  return (
    <div className="tool-fallback" aria-hidden="true">
      <span className="tool-fallback-body" />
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
  return (
    <div className="tool-slot">
      <ToolBoundary>
        <Suspense fallback={<ToolFallback />}>
          <ToolStage />
        </Suspense>
      </ToolBoundary>
    </div>
  );
}
