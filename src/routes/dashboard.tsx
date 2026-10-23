import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, FilePlus2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DemoNotice, EmptyState, IssueLink, PageHeading, SiteFrame } from "@/components/civic";
import { readFeedback, statuses, type IssueStatus } from "@/lib/civic-data";
import { useCivicIssues } from "@/lib/civic-store";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [
    { title: "Your civic activity | Surround 360" },
    { name: "description", content: "Follow your reports and community contributions in the Surround 360 browser demo." },
    { property: "og:title", content: "Your civic activity | Surround 360" },
    { property: "og:description", content: "Track report activity in the simulated Surround 360 demo." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { issues } = useCivicIssues();
  const [status, setStatus] = useState("");
  const [feedback, setFeedback] = useState(() => ({} as ReturnType<typeof readFeedback>));
  useEffect(() => { setFeedback(readFeedback()); }, []);
  const myIssues = issues.filter((issue) => issue.reporterId === "demo-user");
  const active = myIssues.filter((issue) => issue.status !== "Resolved").length;
  const resolved = myIssues.filter((issue) => issue.status === "Resolved").length;
  const contributed = Object.values(feedback).reduce((sum, kinds) => sum + kinds.filter((kind) => kind === "confirm" || kind === "still-happening").length, 0);
  const visibleIssues = useMemo(() => status ? myIssues.filter((issue) => issue.status === status) : myIssues, [myIssues, status]);

  return <SiteFrame compact><div className="page-gutter max-w-5xl py-10 sm:py-14">
    <div className="mb-9 flex flex-wrap items-end justify-between gap-5"><div><DemoNotice>DEMO SESSION · BROWSER-LOCAL</DemoNotice><div className="mt-5"><PageHeading eyebrow="Your civic activity" title="The reports you’re following." description="A local demo view of reports submitted by the sample Surround 360 user." /></div></div><Button asChild><Link to="/report"><FilePlus2 /> New report</Link></Button></div>
    <div className="grid grid-cols-2 border-y border-border sm:grid-cols-4">
      {[[myIssues.length, "Reports submitted"], [active, "Active reports"], [resolved, "Resolved reports"], [contributed, "Feedback shared"]].map(([value, label]) => <div key={label as string} className="border-r border-border px-3 py-5 last:border-r-0 sm:px-5"><p className="font-display text-2xl font-semibold tabular-nums">{value}</p><p className="mt-1 text-xs text-muted-foreground">{label}</p></div>)}
    </div>
    <p className="my-5 border-l-2 border-civic-moss bg-secondary/50 px-4 py-3 text-xs leading-5 text-muted-foreground">This is a disclosed demo identity. Reports and feedback are stored only in this browser; they are not shared with other users.</p>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4"><h2 className="font-display text-xl font-semibold">Your reports</h2><label className="flex items-center gap-2 text-xs text-muted-foreground">Filter by status<select aria-label="Filter reports by status" value={status} onChange={(event) => setStatus(event.target.value)} className="h-9 border border-input bg-background px-3 text-xs"><option value="">All statuses</option>{statuses.map((item: IssueStatus) => <option key={item}>{item}</option>)}</select></label></div>
    {visibleIssues.length ? visibleIssues.map((issue) => <IssueLink key={issue.id} issue={issue} />) : <EmptyState title={myIssues.length ? "No reports in this status" : "You haven’t reported an issue yet."} description={myIssues.length ? "Choose another status to see your reports." : "Start with something you’ve noticed nearby. Your report stays in this browser demo."} action={!myIssues.length ? <Button asChild><Link to="/report">Report your first issue <ArrowRight /></Link></Button> : undefined} />}
    </div></SiteFrame>;
}