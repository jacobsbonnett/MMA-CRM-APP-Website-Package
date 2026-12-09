import Link from "next/link";
import { Plus } from "lucide-react";
import {
  AdminPageHeader,
  EmptyState,
  StatusPill,
} from "@/components/admin/admin-shell";
import { getAdminList } from "@/lib/admin/data";
import { requireStaff } from "@/lib/admin/auth";

export default async function ContentPage() {
  await requireStaff(["super_admin", "admin"]);
  const posts = await getAdminList("blog_posts");
  return (
    <>
      <AdminPageHeader
        eyebrow="Website content"
        title="Campo journal"
        description="Draft, review, and publish academy articles."
        actions={
          <Link className="admin-button primary" href="/admin/content/new">
            <Plus size={16} />
            New article
          </Link>
        }
      />
      <section className="admin-table-card">
        {posts.length ? (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Article</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Published</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((item) => {
                  const row = item as {
                    id: string;
                    title: string;
                    slug: string;
                    excerpt: string;
                    category: string;
                    status: string;
                    published_at: string | null;
                    updated_at: string;
                  };
                  return (
                    <tr key={row.id}>
                      <td>
                        <strong>{row.title}</strong>
                        <small>/blog/{row.slug}</small>
                      </td>
                      <td>{row.category}</td>
                      <td>
                        <StatusPill
                          tone={
                            row.status === "published"
                              ? "green"
                              : row.status === "archived"
                                ? "red"
                                : "amber"
                          }
                        >
                          {row.status}
                        </StatusPill>
                      </td>
                      <td>
                        {row.published_at
                          ? new Intl.DateTimeFormat("en-US", {
                              dateStyle: "medium",
                            }).format(new Date(row.published_at))
                          : "—"}
                      </td>
                      <td>
                        {new Intl.DateTimeFormat("en-US", {
                          dateStyle: "medium",
                        }).format(new Date(row.updated_at))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No managed articles yet">
            Create a draft. Publishing will make database-backed articles
            available to the public journal.
          </EmptyState>
        )}
      </section>
    </>
  );
}
