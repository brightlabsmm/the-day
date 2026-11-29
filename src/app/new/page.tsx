import { permanentRedirect } from "next/navigation";

/** The new design was previewed here before it became the homepage; old links go to "/". */
export default function NewPage() {
  permanentRedirect("/");
}
