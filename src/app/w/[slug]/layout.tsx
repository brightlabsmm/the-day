import type { ReactNode } from "react";
// The designs' styles load only on invitation pages, not on the landing page, showcase or admin.
import "../../templates.css";

export default function InvitationLayout({ children }: { children: ReactNode }) {
  return children;
}
