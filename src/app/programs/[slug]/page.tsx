import { permanentRedirect } from "next/navigation";
export default async function LegacyProgram({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  permanentRedirect("/training/" + encodeURIComponent(slug));
}
