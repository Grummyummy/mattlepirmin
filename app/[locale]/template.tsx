import type { ReactNode } from "react";

/**
 * Re-mounts on every navigation → a short, quiet page entrance (fade + 12px rise).
 * Nav and footer live in the layout and stay put, so only content moves.
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
