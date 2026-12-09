import { permanentRedirect } from "next/navigation";
export default function LegacyRoute() {
  permanentRedirect("/training");
}
