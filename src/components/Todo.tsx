import type { ReactNode } from "react";

/** Visible marker for data missing from the sources (CV, LinkedIn, GitHub). Never invent it. */
export function Todo({ children }: { children: ReactNode }) {
  return <span className="todo">{children}</span>;
}
