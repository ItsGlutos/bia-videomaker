/** Cruzeta de registro — a marca de impressão que substitui o grid. */
export function RegisterMark({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `reg-mark ${className}` : "reg-mark"}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="6.2" fill="none" stroke="currentColor" strokeWidth="1" />
      <path
        d="M12 0v8.2M12 15.8V24M0 12h8.2M15.8 12H24"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

/** Quatro cruzetas nos cantos de uma área — usadas para registrar um bloco. */
export function CropMarks() {
  return (
    <span className="crop-marks" aria-hidden="true">
      <i className="crop crop-tl" />
      <i className="crop crop-tr" />
      <i className="crop crop-bl" />
      <i className="crop crop-br" />
    </span>
  );
}
