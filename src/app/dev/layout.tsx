import type { ReactNode } from "react";
// Developer previews render the designs, so they need the designs' styles too.
import "../templates.css";

export default function DevLayout({ children }: { children: ReactNode }) {
  return children;
}
