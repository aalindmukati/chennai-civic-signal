import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowUpDown, LocateFixed, MapPin, Search, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CategoryIcon, DemoNotice, EmptyState, IssueLink, PageHeading, SiteFrame } from "@/components/civic";
import { categories, demoLocalities, statuses, type Category, type IssueStatus } from "@/lib/civic-data";
import { useCivicIssues } from "@/lib/civic-store";

type ExploreSearch = { category?: string };

export const Route = createFileRoute("/explore")({
  validateSearch: (search: Record<string, unknown>): ExploreSearch => typeof search["category"] === "string" ? { category: search["category"] as string } : {},
  head: () => ({ meta: [
    { title: "Explore civic issues near Chennai | Surround 360" },
    { name: "description", content: "Search and explore simulated civic issue reports across Chennai neighborhoods." },
    { property: "og:title", content: "Explore civic issues near Chennai | Surround 360" },
    { property: "og:description", content: "See simulated community reports by category, locality, and status." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: ExplorePage,
});

function ExplorePage() {
  const { category: routeCategory } = Route.useSearch();
  const { issues } = useCivicIssues();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(routeCategory ?? "");
  const [status, setStatus] = useState("");
  const [locality, setLocality] = useState("");
  const [sort, setSort] = useState("recent");
  const [selected, setSelected] = useState("");
  const [mobileView, setMobileView] = useState<"list" | "map">("list");

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return issues.filter((issue) => {
      const matchesQuery = !term || `${issue.title} ${issue.category} ${issue.locality} ${issue.id}`.toLocaleLowerCase().includes(term);
      return matchesQuery && (!category || issue.category === category) && (!status || issue.status === status) && (!locality || issue.locality === locality);
    }).sort((a, b) => sort === "confirmed" ? b.confirmationCount - a.confirmationCount : sort === "severity" ? ["Critical", "High", "Medium", "Low"].indexOf(a.severity) - ["Critical", "High", "Medium", "Low"].indexOf(b.severity) : b.createdAt.localeCompare(a.createdAt));
  }, [category, issues, locality, query, sort, status]);

  const clearFilters = () => { setQuery(""); setCategory(""); setStatus(""); setLocality(""); setSort("recent"); };
  const chooseMarker = (id: string) => {
    setSelected(id);
    document.getElementById(`report-${id}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  return <SiteFrame compact>
    <div className="page-gutter py-8 sm:py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><PageHeading eyebrow="Community reports · Chennai" title="Explore civic issues" description="Understand what’s happening around your community." /><DemoNotice /></div>
      <div className="grid gap-3 lg:grid-cols-[1fr_220px]">
        <label className="relative block"><span className="sr-only">Search by locality, issue, or category</span><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by locality, issue, or category" className="pl-10" /></label>
        <label className="sr-only" htmlFor="locality-select">Select a sample locality</label><select id="locality-select" value={locality} onChange={(event) => setLocality(event.target.value)} className="h-10 border border-input bg-background px-3 text-sm"><option value="">All sample localities</option>{demoLocalities.map((name) => <option key={name}>{name}</option>)}</select>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <SlidersHorizontal aria-hidden="true" className="mr-1 size-4 text-muted-foreground" />
        <label className="sr-only" htmlFor="category-filter">Category filter</label><select id="category-filter" value={category} onChange={(event) => setCategory(event.target.value)} className="h-9 border border-input bg-background px-3 text-xs"><option value="">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select>
        <label className="sr-only" htmlFor="status-filter">Status filter</label><select id="status-filter" value={status} onChange={(event) => setStatus(event.target.value)} className="h-9 border border-input bg-background px-3 text-xs"><option value="">All statuses</option>{statuses.map((item: IssueStatus) => <option key={item}>{item}</option>)}</select>
        <label className="sr-only" htmlFor="sort-filter">Sort reports</label><select id="sort-filter" value={sort} onChange={(event) => setSort(event.target.value)} className="h-9 border border-input bg-background px-3 text-xs"><option value="recent">Recently reported</option><option value="confirmed">Most confirmed</option><option value="severity">Highest severity</option></select>
        {(category || status || locality || query) && <Button variant="ghost" size="sm" onClick={clearFilters}>Clear filters</Button>}
        <span className="ml-auto text-xs tabular-nums text-muted-foreground">{filtered.length} sample {filtered.length === 1 ? "report" : "reports"}</span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section aria-label="Simulated Chennai report locations" className={`relative min-h-[360px] overflow-hidden border border-border bg-[#e9eee5] sm:min-h-[540px] ${mobileView === "map" ? "block" : "hidden lg:block"}`}>
          <div className="absolute inset-0 map-grid" aria-hidden="true" />
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
            <path d="M-5 28 C 15 20, 24 39, 42 33 S 74 17, 105 33 M-5 63 C 18 54, 20 75, 43 68 S 70 54, 106 68 M 24 -5 C 36 19, 24 31, 40 49 S 60 73, 52 106 M 76 -5 C 63 22, 81 35, 66 50 S 78 73, 89 104" fill="none" stroke="var(--civic-concrete)" strokeWidth="1.15" vectorEffect="non-scaling-stroke" />
            <path d="M4 46 C 22 43, 33 51, 50 45 S 77 38, 97 46" fill="none" stroke="oklch(0.74 0.06 198)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="absolute left-[8%] top-[22%] map-label">ANNA NAGAR</span><span className="absolute left-[37%] top-[41%] map-label">MYLAPORE</span><span className="absolute left-[60%] top-[22%] map-label">BESANT NAGAR</span><span className="absolute left-[66%] top-[72%] map-label">VELACHERY</span><span className="absolute left-[34%] top-[70%] map-label">T. NAGAR</span>
          {filtered.map((issue) => <button key={issue.id} type="button" onClick={() => chooseMarker(issue.id)} aria-label={`Select ${issue.title} in ${issue.locality}`} aria-pressed={selected === issue.id} className={`map-marker marker-${issue.status === "Resolved" ? "resolved" : issue.status === "In Progress" ? "progress" : "open"} ${selected === issue.id ? "is-selected" : ""}`} style={{ left: `${issue.mapX}%`, top: `${issue.mapY}%` }}><span className="map-marker-inner"><MapPin className="size-4" fill="currentColor" /></span></button>)}
          <div className="absolute bottom-3 left-3 border border-border bg-background/95 px-3 py-2 text-[10px] leading-4 text-muted-foreground"><span className="font-semibold text-foreground">Chennai sample view</span><br />Illustrative locations · Not live GPS data</div>
          <div className="absolute bottom-3 right-3 border border-border bg-background/95 px-3 py-2 text-[10px] text-muted-foreground">● Open <span className="ml-2 text-civic-amber">● In progress</span> <span className="ml-2 text-civic-moss">● Resolved</span></div>
        </section>
        <section className={`min-w-0 ${mobileView === "list" ? "block" : "hidden lg:block"}`} aria-label="Filtered issue reports">
          <div className="mb-2 hidden items-center justify-between border-b border-border pb-3 lg:flex"><span className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">Issue reports</span><ArrowUpDown className="size-4 text-muted-foreground" /></div>
          <div className="max-h-[650px] overflow-y-auto pr-1">
            {filtered.length > 0 ? filtered.map((issue) => <div key={issue.id} id={`report-${issue.id}`} onMouseEnter={() => setSelected(issue.id)} onFocus={() => setSelected(issue.id)}><IssueLink issue={issue} selected={selected === issue.id} /></div>) : <EmptyState title="No reports match those filters" description="Try another category or locality, or clear filters to see all sample reports." action={<Button variant="outline" onClick={clearFilters}>Clear filters</Button>} />}
          </div>
        </section>
      </div>
      <div className="fixed inset-x-4 bottom-4 z-30 grid grid-cols-2 border border-border bg-background p-1 shadow-md lg:hidden" aria-label="Choose map or list view"><Button variant={mobileView === "list" ? "default" : "ghost"} size="sm" onClick={() => setMobileView("list")}>List</Button><Button variant={mobileView === "map" ? "default" : "ghost"} size="sm" onClick={() => setMobileView("map")}>Map</Button></div>
      <div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground"><LocateFixed className="size-4" />Sample locations are illustrative and centered around Chennai.</div>
      <div className="mt-6 flex items-center justify-between border-t border-border pt-4"><DemoNotice /><Button asChild size="sm"><Link to="/report">Report an issue</Link></Button></div>
    </div>
  </SiteFrame>;
}