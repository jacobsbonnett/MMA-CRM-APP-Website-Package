"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity, BadgeCheck, BookOpen, CalendarCheck2, CalendarDays, ChartNoAxesCombined,
  ChevronRight, Contact, Handshake, LayoutDashboard, LogOut, Menu,
  Settings, ShieldCheck, UserRoundCog, Users, X,
} from "lucide-react";
import { useState } from "react";
import { adminLogout } from "@/app/admin/actions";
import type { StaffSession } from "@/lib/admin/auth";

const links = [
  ["Overview", "/admin", LayoutDashboard, ["super_admin","admin","coach"]],
  ["CRM", "/admin/crm", Contact, ["super_admin","admin","coach"]],
  ["Calendar", "/admin/calendar", CalendarDays, ["super_admin","admin","coach"]],
  ["Attendance", "/admin/attendance", CalendarCheck2, ["super_admin","admin","coach"]],
  ["Members", "/admin/members", Users, ["super_admin","admin","coach"]],
  ["Achievements", "/admin/achievements", BadgeCheck, ["super_admin","admin"]],
  ["App Management", "/admin/app-management", Activity, ["super_admin","admin"]],
  ["Coaches", "/admin/coaches", UserRoundCog, ["super_admin","admin","coach"]],
  ["Blog", "/admin/content", BookOpen, ["super_admin","admin"]],
  ["Partners", "/admin/partners", Handshake, ["super_admin","admin"]],
  ["Affiliations", "/admin/affiliations", BadgeCheck, ["super_admin","admin"]],
  ["Analytics", "/admin/analytics", ChartNoAxesCombined, ["super_admin","admin"]],
  ["Staff access", "/admin/users", ShieldCheck, ["super_admin"]],
  ["Settings", "/admin/settings", Settings, ["super_admin"]],
] as const;

export function AdminShell({ session, children, sandbox = false }: { session: StaffSession; children: React.ReactNode; sandbox?: boolean }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const visible = links.filter((item) => (item[3] as readonly string[]).includes(session.role));
  return (
    <div className="admin-root">
      <aside className={`admin-sidebar ${open ? "is-open" : ""}`}>
        <div className="admin-brand">
          <Image src="/brand/campo-badge.png" alt="" width={48} height={48} />
          <div><strong>CAMPO <span>MMA</span></strong><small>Operations</small></div>
          <button className="admin-close" onClick={() => setOpen(false)} aria-label="Close admin navigation"><X /></button>
        </div>
        <nav aria-label="Admin navigation">
          {visible.map(([label, href, Icon]) => {
            const memberWorkspace = label === "Members" && (path.startsWith("/admin/training") || path.startsWith("/admin/fighter-cards"));
            const active = href === "/admin" ? path === href : path.startsWith(href) || memberWorkspace;
            return <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)}><Icon size={18}/><span>{label}</span>{active && <ChevronRight size={15}/>}</Link>;
          })}
        </nav>
        <div className="admin-sidebar-footer">
          <div className="admin-user"><span>{session.displayName.slice(0,2).toUpperCase()}</span><div><strong>{session.displayName}</strong><small>{session.role.replace("_"," ")}</small></div></div>
          <form action={adminLogout}><button aria-label="Sign out"><LogOut size={18}/></button></form>
        </div>
      </aside>
      {open && <button className="admin-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)}/>} 
      <div className="admin-main">
        {sandbox && <div className="admin-sandbox-banner"><strong>Local sandbox</strong><span>Changes stay on this computer. Supabase is not connected.</span></div>}
        <header className="admin-topbar">
          <button className="admin-menu" onClick={() => setOpen(true)} aria-label="Open admin navigation"><Menu /></button>
          <div><Activity size={16}/><span>Live operations</span></div>
          <Link href="/" target="_blank">View website ↗</Link>
        </header>
        <main id="admin-content" className="admin-content">{children}</main>
      </div>
    </div>
  );
}

export function AdminPageHeader({ eyebrow, title, description, actions }: { eyebrow: string; title: string; description?: string; actions?: React.ReactNode }) {
  return <header className="admin-page-header"><div><p>{eyebrow}</p><h1>{title}</h1>{description && <span>{description}</span>}</div>{actions && <div className="admin-page-actions">{actions}</div>}</header>;
}

export function EmptyState({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="admin-empty"><span>CM</span><h3>{title}</h3><p>{children}</p></div>;
}

export function StatusPill({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral"|"red"|"green"|"amber" }) {
  return <span className={`admin-status ${tone}`}>{children}</span>;
}
