"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  ChartColumn,
  ChevronDown,
  CircleCheck,
  ExternalLink,
  Folder,
  Globe,
  House,
  Image as ImageIcon,
  Images,
  LayoutGrid,
  Link2,
  List,
  LogOut,
  Menu,
  Monitor,
  Moon,
  PenLine,
  Search,
  SearchCheck,
  Settings,
  Star,
  Sun,
  Tag,
  TrendingUp,
  Type,
  UserCog,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { useAdmin } from "./AdminProvider";

type Item = { href: string; label: string; icon: LucideIcon; count?: string };
type Group = { id: string; heading: string; items: Item[] };

// Same order, names and outline icons as the live website manager, mapped onto this website's sections.
const groups: Group[] = [
  {
    id: "overview",
    heading: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: House },
      { href: "/admin/analytics", label: "Analytics", icon: ChartColumn },
      { href: "/admin/leads", label: "Leads", icon: Users, count: "inquiries" },
    ],
  },
  {
    id: "content",
    heading: "Your content",
    items: [
      { href: "/admin/projects", label: "Projects", icon: Building2, count: "projects" },
      { href: "/admin/gallery", label: "Gallery", icon: ImageIcon, count: "gallery" },
      { href: "/admin/services", label: "Services", icon: LayoutGrid, count: "services" },
      { href: "/admin/blogs", label: "Blog posts", icon: PenLine, count: "blogs" },
      { href: "/admin/media-coverage", label: "Media coverage", icon: TrendingUp, count: "media-coverage" },
      { href: "/admin/team-members", label: "Team members", icon: Users, count: "team-members" },
      { href: "/admin/testimonials", label: "Testimonials", icon: Star, count: "testimonials" },
      { href: "/admin/why-choose-us", label: "Why choose us", icon: CircleCheck, count: "why-choose-us" },
      { href: "/admin/process-steps", label: "Process steps", icon: List, count: "process-steps" },
      { href: "/admin/statistics", label: "Statistics", icon: TrendingUp, count: "statistics" },
      { href: "/admin/project-categories", label: "Project categories", icon: Folder, count: "project-categories" },
      { href: "/admin/gallery-categories", label: "Gallery categories", icon: Folder, count: "gallery-categories" },
      { href: "/admin/blog-categories", label: "Blog categories", icon: Folder, count: "blog-categories" },
      { href: "/admin/blog-tags", label: "Blog tags", icon: Tag, count: "blog-tags" },
    ],
  },
  {
    id: "website",
    heading: "Website",
    items: [
      { href: "/admin/page-text", label: "Page text", icon: Type, count: "page-text" },
      { href: "/admin/site-seo", label: "Site & SEO", icon: Globe },
      { href: "/admin/media-library", label: "Media library", icon: Images, count: "media-library" },
      { href: "/admin/seo-approvals", label: "SEO approvals", icon: SearchCheck, count: "seo-approvals" },
      { href: "/admin/backlinks", label: "Backlinks", icon: Link2, count: "backlinks" },
    ],
  },
  {
    id: "account",
    heading: "Account",
    items: [
      { href: "/admin/users", label: "Users", icon: UserCog, count: "users" },
      { href: "/admin/settings", label: "Settings", icon: Settings },
    ],
  },
];


const allItems = groups.flatMap((g) => g.items);
const themes = [
  { id: "light", label: "Light", icon: Sun },
  { id: "auto", label: "Auto", icon: Monitor },
  { id: "dark", label: "Dark", icon: Moon },
] as const;

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { logout } = useAuth();
  const { theme, setTheme, counts, refreshCounts } = useAdmin();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [closed, setClosed] = useState<Record<string, boolean>>({});

  // the counts are loaded once when the manager opens, then refreshed after each save or delete
  useEffect(() => {
    refreshCounts();
  }, [refreshCounts]);

  const current = allItems.find((i) => (i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href)));
  const q = query.trim().toLowerCase();

  const visible = useMemo(
    () => groups.map((g) => ({ ...g, items: q ? g.items.filter((i) => i.label.toLowerCase().includes(q)) : g.items })).filter((g) => g.items.length),
    [q],
  );

  return (
    <div className="adm-shell">
      <aside className="adm-side" data-open={open} aria-label="Admin menu">
        <div className="adm-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="adm-logo-img adm-logo-light" src="/images/logo.svg" alt="Shilakshya" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="adm-logo-img adm-logo-dark" src="/images/logo-white.svg" alt="" aria-hidden />
          <small>Website manager</small>
        </div>

        <div className="adm-side-search">
          <Search aria-hidden />
          <input className="adm-input" type="search" placeholder="Find a section…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Find a section" />
        </div>

        <nav className="adm-nav" aria-label="Sections">
          {visible.map((group) => {
            const collapsed = !q && closed[group.id];
            return (
              <div key={group.id}>
                <button type="button" className="adm-nav-h" aria-expanded={!collapsed} onClick={() => setClosed((c) => ({ ...c, [group.id]: !c[group.id] }))}>
                  <ChevronDown aria-hidden style={{ transform: collapsed ? "rotate(-90deg)" : undefined }} />
                  {group.heading}
                </button>
                {!collapsed &&
                  group.items.map((item) => {
                    const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
                    const n = item.count ? counts[item.count] : undefined;
                    return (
                      <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)}>
                        <item.icon aria-hidden />
                        <span style={{ flex: 1 }}>{item.label}</span>
                        {typeof n === "number" && (
                          <span className={`adm-count${item.count === "inquiries" && n > 0 ? " hot" : ""}`} title={item.count === "inquiries" ? "New inquiries" : undefined}>
                            {n}
                          </span>
                        )}
                      </Link>
                    );
                  })}
              </div>
            );
          })}
          {visible.length === 0 && <p className="adm-help" style={{ padding: "10px" }}>No section matches “{query}”.</p>}
        </nav>

        <div className="adm-side-foot">
          <Link href="/" target="_blank" className="adm-view">
            <ExternalLink aria-hidden /> View my website
          </Link>
          <div className="adm-seg" role="radiogroup" aria-label="Theme">
            {themes.map((t) => (
              <button key={t.id} type="button" role="radio" aria-checked={theme === t.id} onClick={() => setTheme(t.id)}>
                <t.icon aria-hidden /> {t.label}
              </button>
            ))}
          </div>
          <button type="button" className="adm-btn adm-signout" onClick={() => logout()}>
            <LogOut /> Sign out
          </button>
        </div>
      </aside>
      <div className="adm-scrim" data-open={open} onClick={() => setOpen(false)} />

      <div className="adm-main">
        <header className="adm-top">
          <button type="button" className="adm-btn icon adm-menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu />
          </button>
          <h1>{current?.label ?? "Admin"}</h1>
        </header>
        <main className="adm-page">{children}</main>
      </div>
    </div>
  );
}
