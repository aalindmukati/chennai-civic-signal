import { useState, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { ArrowRight, Check, Leaf, MapPin, Menu, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { categories, statusSlug, type Issue, type IssueStatus } from "@/lib/civic-data";

export function CivicMark({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" aria-label="CivicGreen home" className="inline-flex items-center gap-2.5 text-civic-ink">
      <span className="relative flex size-8 items-center justify-center rounded-full bg-civic-forest text-primary-foreground">
        <MapPin className="size-[18px]" strokeWidth={1.8} />
        <Leaf className="absolute left-[11px] top-[8px] size-[8px]" strokeWidth={2} />
      </span>
      {!compact && <span className="font-display text-[19px] font-bold tracking-normal">civicgreen</span>}
    </Link>
  );
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = useLocation({ select: (location) => location.pathname });
  const navClass = (path: string) => `text-sm transition-colors hover:text-civic-forest ${pathname === path ? "font-semibold text-civic-forest" : "text-muted-foreground"}`;

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur-sm">
      <div className="page-gutter flex h-[68px] items-center justify-between gap-4">
        <CivicMark />
        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
          <Link className={navClass("/explore")} to="/explore">Explore issues</Link>
          <Link className="text-sm text-muted-foreground transition-colors hover:text-civic-forest" to="/#how-it-works">How it works</Link>
          <Link className="text-sm text-muted-foreground transition-colors hover:text-civic-forest" to="/#community-impact">Community impact</Link>
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Button variant="ghost" size="sm" asChild><Link to="/dashboard">My activity</Link></Button>
          <Button size="sm" asChild><Link to="/report">Report an issue <ArrowRight /></Link></Button>
        </div>
        <Button aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} variant="ghost" size="icon" className="md:hidden">
          {menuOpen ? <X /> : <Menu />}
        </Button>
      </div>
      {menuOpen && (
        <nav aria-label="Mobile navigation" className="page-gutter grid gap-1 border-t border-border py-3 md:hidden">
          <Link onClick={() => setMenuOpen(false)} className="rounded-sm px-3 py-3 text-sm hover:bg-muted" to="/explore">Explore issues</Link>
          <Link onClick={() => setMenuOpen(false)} className="rounded-sm px-3 py-3 text-sm hover:bg-muted" to="/#how-it-works">How it works</Link>
          <Link onClick={() => setMenuOpen(false)} className="rounded-sm px-3 py-3 text-sm hover:bg-muted" to="/#community-impact">Community impact</Link>
          <Link onClick={() => setMenuOpen(false)} className="rounded-sm px-3 py-3 text-sm hover:bg-muted" to="/dashboard">My activity</Link>
          <Button asChild className="mt-2"><Link onClick={() => setMenuOpen(false)} to="/report">Report an issue <ArrowRight /></Link></Button>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  const [privacyOpen, setPrivacyOpen] = useState(false);
  return (
    <footer className="border-t border-border bg-background">
      <div className="page-gutter grid gap-8 py-10 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="space-y-3">
          <CivicMark />
          <p className="max-w-lg text-xs leading-5 text-muted-foreground">CivicGreen is an interactive demo. Sample reports are simulated, stored only in this browser, and are not sent to a government authority.</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
          <Link className="hover:text-foreground" to="/explore">Explore</Link>
          <Link className="hover:text-foreground" to="/dashboard">My activity</Link>
          <Link className="hover:text-foreground" to="/admin">Operations demo</Link>
          <Button variant="link" size="sm" onClick={() => setPrivacyOpen(true)} className="h-auto p-0 text-sm font-normal text-muted-foreground">Privacy</Button>
        </div>
      </div>
      <div className="page-gutter border-t border-border py-4 text-xs text-muted-foreground">© 2026 CivicGreen · Chennai sample data</div>
      {privacyOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/30 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setPrivacyOpen(false); }}>
        <section aria-labelledby="privacy-heading" aria-modal="true" className="w-full max-w-md border border-border bg-background p-6 shadow-xl" role="dialog">
          <div className="mb-4 flex items-start justify-between gap-4"><h2 id="privacy-heading" className="font-display text-xl font-semibold">Privacy in this demo</h2><Button aria-label="Close privacy information" variant="ghost" size="icon" onClick={() => setPrivacyOpen(false)}><X /></Button></div>
          <p className="text-sm leading-6 text-muted-foreground">Reports and community feedback are stored in this browser only. This prototype does not create accounts, share your information with other people, or submit reports to an authority.</p>
          <Button className="mt-6" onClick={() => setPrivacyOpen(false)}>Close</Button>
        </section>
      </div>}
    </footer>
  );
}

export function SiteFrame({ children, compact = false }: { children: ReactNode; compact?: boolean }) {
  return <><SiteHeader /><main className={compact ? "min-h-[70vh]" : "min-h-screen"}>{children}</main><SiteFooter /></>;
}

export function StatusPill({ status }: { status: IssueStatus }) {
  return <span className={`status-pill status-${statusSlug(status)}`}><span aria-hidden="true" className="status-dot" />{status}</span>;
}

export function SeverityLabel({ severity }: { severity: Issue["severity"] }) {
  return <span className={`severity-label severity-${severity.toLocaleLowerCase()}`}>{severity}</span>;
}

export function IssueLink({ issue, selected = false }: { issue: Issue; selected?: boolean }) {
  return <Link to="/issues/$id" params={{ id: issue.id }} className={`issue-link group grid grid-cols-[76px_1fr] gap-4 border-b border-border py-4 transition-colors ${selected ? "bg-accent/50" : "hover:bg-muted/50"}`}>
    <div aria-hidden="true" className="issue-thumb"><MapPin className="size-5" strokeWidth={1.7} /></div>
    <div className="min-w-0">
      <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground"><span>{issue.category}</span><span aria-hidden="true">·</span><span>{issue.locality}</span></div>
      <h3 className="truncate font-display text-[15px] font-semibold text-foreground group-hover:text-civic-forest">{issue.title}</h3>
      <div className="mt-2 flex flex-wrap items-center gap-2"><StatusPill status={issue.status} /><SeverityLabel severity={issue.severity} /><span className="text-xs text-muted-foreground">{issue.confirmationCount} confirmations</span></div>
    </div>
  </Link>;
}

export function DemoNotice({ children = "SIMULATED CHENNAI DATA · NOT LIVE MUNICIPAL RECORDS" }: { children?: ReactNode }) {
  return <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.08em] text-muted-foreground"><span className="size-1.5 rounded-full bg-civic-moss" />{children}</div>;
}

export function PageHeading({ eyebrow, title, description, as = "h1" }: { eyebrow?: string; title: string; description?: string; as?: "h1" | "h2" }) {
  const Heading = as;
  return <div className="space-y-3">{eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.08em] text-civic-forest">{eyebrow}</p>}<Heading className="font-display text-3xl font-semibold leading-tight sm:text-4xl">{title}</Heading>{description && <p className="max-w-2xl text-base leading-7 text-muted-foreground">{description}</p>}</div>;
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="grid min-h-52 place-items-center border border-dashed border-border p-8 text-center"><div className="max-w-sm space-y-3"><div className="mx-auto grid size-10 place-items-center rounded-full bg-secondary text-civic-forest"><Check className="size-5" /></div><h2 className="font-display text-lg font-semibold">{title}</h2><p className="text-sm leading-6 text-muted-foreground">{description}</p>{action}</div></div>;
}

export function CategoryIcon({ category }: { category: (typeof categories)[number] }) {
  const icon = category.includes("Water") ? "≈" : category.includes("Drain") ? "⌁" : category.includes("Waste") ? "▤" : category.includes("Road") ? "↗" : category.includes("Street") ? "✳" : category.includes("Trees") ? "♧" : category.includes("Hygiene") ? "＋" : "!";
  return <span aria-hidden="true" className="grid size-8 place-items-center border border-border text-sm font-semibold text-civic-forest">{icon}</span>;
}