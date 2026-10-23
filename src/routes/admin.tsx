import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowUpDown, ShieldAlert } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DemoNotice, PageHeading, SeverityLabel, SiteFrame, StatusPill } from "@/components/civic";
import { categories, priorityScore, severities, statuses, type IssueStatus } from "@/lib/civic-data";
import { useCivicIssues } from "@/lib/civic-store";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [
    { title: "Civic operations demo | Surround 360" },
    { name: "description", content: "A simulated workspace for reviewing Surround 360 sample reports." },
    { name: "robots", content: "noindex" },
    { property: "og:title", content: "Civic operations demo | Surround 360" },
    { property: "og:description", content: "Demonstration workspace with simulated civic reports." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: AdminPage,
});

function AdminPage() {
  const { issues, saveIssues } = useCivicIssues();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [severity, setSeverity] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("date");
  const [message, setMessage] = useState("");

  const rows = useMemo(() => issues.filter((issue) => {
    const term = query.toLocaleLowerCase();
    return (!term || `${issue.id} ${issue.title} ${issue.locality}`.toLocaleLowerCase().includes(term)) && (!category || issue.category === category) && (!severity || issue.severity === severity) && (!status || issue.status === status);
  }).sort((a, b) => sort === "severity" ? priorityScore(b) - priorityScore(a) : b.createdAt.localeCompare(a.createdAt)), [category, issues, query, severity, sort, status]);

  const changeStatus = (id: string, next: IssueStatus) => {
    const now = new Date().toISOString();
    const updated = issues.map((issue) => issue.id !== id || issue.status === next ? issue : {
      ...issue, status: next, updatedAt: now, ...(next === "Resolved" ? { resolvedAt: now } : {}),
      activities: [...issue.activities, { id: `${id}-${now}`, type: "status" as const, previousStatus: issue.status, newStatus: next, description: `Demo status changed to ${next}`, createdAt: now }],
    });
    setMessage(saveIssues(updated) ? `${id} updated to ${next}.` : "Could not save that status change in this browser.");
  };

  const open = issues.filter((i) => i.status !== "Resolved");
  const priority = open.slice().sort((a, b) => priorityScore(b) - priorityScore(a)).slice(0, 4);
  const hotspots = Object.entries(issues.reduce<Record<string, number>>((acc, i) => ({ ...acc, [i.locality]: (acc[i.locality] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const sel = "h-9 border border-input bg-background px-2 text-xs";

  return <SiteFrame compact><div className="page-gutter py-10">
    <DemoNotice>DEMONSTRATION WORKSPACE · NO ACCESS CONTROL · NOTHING IS DISPATCHED</DemoNotice>
    <div className="mt-5"><PageHeading title="Civic Operations" description="Review simulated reports, update demo statuses, and see where reports concentrate." /></div>
    <div className="mt-8 grid grid-cols-2 border-y border-border sm:grid-cols-5">
      {[[issues.length, "Total reports"], [open.length, "Open reports"], [open.filter((i) => i.severity === "High" || i.severity === "Critical").length, "High/critical open"], [issues.filter((i) => i.status === "In Progress").length, "In progress"], [issues.filter((i) => i.status === "Resolved").length, "Resolved"]].map(([v, l]) => <div key={l as string} className="border-r border-border px-4 py-5 last:border-r-0"><p className="font-display text-2xl font-semibold tabular-nums">{v}</p><p className="text-xs text-muted-foreground">{l}</p></div>)}
    </div>
    <div className="mt-8 grid gap-8 lg:grid-cols-2">
      <section><h2 className="flex items-center gap-2 font-display text-lg font-semibold"><ShieldAlert className="size-4 text-civic-alert" />Priority queue</h2><p className="mt-1 text-xs text-muted-foreground">Ranked by severity, safety keywords, and confirmations.</p>
        <ol className="mt-3">{priority.map((i) => <li key={i.id} className="flex items-center justify-between gap-3 border-b border-border py-3 text-sm"><Link className="hover:text-civic-forest" to="/issues/$id" params={{ id: i.id }}>{i.id} · {i.title}</Link><SeverityLabel severity={i.severity} /></li>)}</ol></section>
      <section><h2 className="font-display text-lg font-semibold">Report hotspots</h2><p className="mt-1 text-xs text-muted-foreground">Report concentration only, not a verified cause.</p>
        <div className="mt-3 space-y-3">{hotspots.map(([loc, n]) => <div key={loc} className="grid grid-cols-[110px_1fr_24px] items-center gap-3 text-xs"><span>{loc}</span><div className="h-2 bg-muted"><div className="h-full bg-civic-forest" style={{ width: `${n / (hotspots[0]?.[1] ?? 1) * 100}%` }} /></div><span className="text-right">{n}</span></div>)}</div></section>
    </div>
    <section className="mt-10">
      <div className="flex flex-wrap gap-2 border-b border-border pb-4">
        <Input aria-label="Search by ID, title, or locality" placeholder="Search ID, title, or locality" value={query} onChange={(e) => setQuery(e.target.value)} className="max-w-xs" />
        <select aria-label="Category" className={sel} value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All categories</option>{categories.map((c) => <option key={c}>{c}</option>)}</select>
        <select aria-label="Severity" className={sel} value={severity} onChange={(e) => setSeverity(e.target.value)}><option value="">All severities</option>{severities.map((c) => <option key={c}>{c}</option>)}</select>
        <select aria-label="Status" className={sel} value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{statuses.map((c) => <option key={c}>{c}</option>)}</select>
        <Button type="button" variant="outline" size="sm" className="h-9" onClick={() => setSort(sort === "date" ? "severity" : "date")}><ArrowUpDown className="size-3" />Sort: {sort === "date" ? "Newest" : "Priority"}</Button>
      </div>
      <p aria-live="polite" className="min-h-6 py-2 text-xs text-civic-forest">{message}</p>
      <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm"><thead className="text-xs uppercase tracking-wide text-muted-foreground"><tr className="border-b border-border">{["ID", "Issue", "Category", "Locality", "Severity", "Reported", "Status", "Update"].map((h) => <th key={h} className="py-2 pr-3 font-semibold">{h}</th>)}</tr></thead>
        <tbody>{rows.map((i) => <tr key={i.id} className="border-b border-border">
          <td className="py-3 pr-3 text-xs">{i.id}</td><td className="pr-3"><Link className="hover:text-civic-forest" to="/issues/$id" params={{ id: i.id }}>{i.title}</Link><p className="text-xs text-muted-foreground">Suggested: {i.departmentSuggestion}</p></td><td className="pr-3 text-xs">{i.category}</td><td className="pr-3 text-xs">{i.locality}</td><td className="pr-3"><SeverityLabel severity={i.severity} /></td><td className="pr-3 text-xs">{new Date(i.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</td><td className="pr-3"><StatusPill status={i.status} /></td>
          <td><select aria-label={`Update status for ${i.id}`} className={sel} value={i.status} onChange={(e) => changeStatus(i.id, e.target.value as IssueStatus)}>{statuses.map((s) => <option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table></div>
      {!rows.length && <p className="py-8 text-center text-sm text-muted-foreground">No reports match these filters.</p>}
    </section>
  </div></SiteFrame>;
}