import type { ReactNode } from "react";

/**
 * Espaço reservado para animação ou elemento que quebra o padrão.
 * Com `?slots=1` na URL, todos os slots aparecem com contorno e etiqueta.
 */
export function MotionSlot({
  id,
  label,
  className,
  children,
}: {
  id: string;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`motion-slot${className ? ` ${className}` : ""}`}
      data-motion={id}
    >
      <span className="motion-slot-tag" aria-hidden="true">
        {label}
      </span>
      {children}
    </div>
  );
}
