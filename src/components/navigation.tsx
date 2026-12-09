"use client";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { business, navigation } from "@/config/business";
export function Navigation() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
      if (e.key === "Tab") {
        const links = panel.current?.querySelectorAll("a");
        const last = links?.[links.length - 1];
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          toggle.current?.focus();
        } else if (e.shiftKey && document.activeElement === toggle.current) {
          e.preventDefault();
          (last as HTMLElement)?.focus();
        }
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open]);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href="/" aria-label="Campo MMA home">
          {business.logo && (
            <Image src={business.logo} alt="" width={64} height={60} priority />
          )}
          <span>
            CAMPO <b>MMA</b>
          </span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map(([label, url]) => (
            <Link
              key={url}
              href={url}
              aria-current={path === url ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <Link className="button header-cta" href="/start">
          Start training <ArrowUpRight size={17} aria-hidden />
        </Link>
        <button
          ref={toggle}
          className="menu-toggle"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? "Close navigation" : "Open navigation"}
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>
      <div
        className="mobile-menu"
        id="mobile-navigation"
        ref={panel}
        hidden={!open}
      >
        <nav aria-label="Mobile navigation">
          {[...navigation, ["Contact", "/contact"]].map(([label, url]) => (
            <Link
              key={url}
              href={url}
              onClick={() => setOpen(false)}
              aria-current={path === url ? "page" : undefined}
            >
              {label}
              <ArrowUpRight size={19} aria-hidden />
            </Link>
          ))}
          <Link className="button" href="/start" onClick={() => setOpen(false)}>
            Start training <ArrowUpRight size={18} />
          </Link>
        </nav>
      </div>
    </header>
  );
}
