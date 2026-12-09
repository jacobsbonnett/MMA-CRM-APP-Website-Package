import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ArticleEditor } from "@/components/admin/article-editor";
import { requireStaff } from "@/lib/admin/auth";

export default async function NewArticlePage() {
  await requireStaff(["super_admin", "admin"]);
  return (
    <>
      <Link className="admin-back-link" href="/admin/content">
        <ArrowLeft size={15} /> Back to journal
      </Link>
      <ArticleEditor />
    </>
  );
}
