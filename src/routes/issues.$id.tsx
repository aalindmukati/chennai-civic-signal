import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Clock3, MapPin, MessageSquareWarning, ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CategoryIcon, DemoNotice, PageHeading, SeverityLabel, SiteFrame, StatusPill } from "@/components/civic";
import { readFeedback, readIssues, statusSlug, writeFeedback, type FeedbackKind, type Issue } from "@/lib/civic-data";
import { useCivicIssues } from "@/lib/civic-store";

export const Route = createFileRoute("/issues/$id")({
  loader: ({ params }) => {
    const issue = readIssues().find((item) => item.id === params.id);
    if (!issue) throw notFound();
    return { id: params.id };
  },
  head: () => ({ meta: [
    { title: "Civic issue details | CivicGreen" },
    { name: "description", content: "Review the report details, simulated activity, and community feedback for a CivicGreen issue." },
    { property: "og:title", content: "Civic issue details | CivicGreen" },
    { property: "og:description", content: "See report status and activity in the CivicGreen simulated demo." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  notFoundComponent: () => <SiteFrame compact><div className="page-gutter py-20"><PageHeading title="Report not found" description="That reference ID is not in the reports saved in this browser." /><Button asChild className="mt-6"><Link to="/explore">Browse sample reports</Link></Button></div></SiteFrame>,
  component: IssuePage,
});

function IssuePage() {
  const { id } = Route.useParams();
  const { issues, saveIssues } = useCivicIssues();
  const [feedback, setFeedback] = useState(() => typeof window === "undefined" ? {} : readFeedback());
  const [message, setMessage] = useState("");
  const [flagOpen, setFlagOpen] = useState(false);
  const [flagText, setFlagText] = useState("");
  const issue = issues.find((item) => item.id === id);

  const addFeedback = (kind: FeedbackKind, success: string) => {
    const current = readFeedback();
    const existing = current[id] ?? [];
    if (existing.includes(kind)) { setMessage("This browser has already recorded that feedback for this report."); return; }
    const updatedFeedback = { ...current, [id]: [...existing, kind] };
    if (!writeFeedback(updatedFeedback)) { setMessage("Could not save the feedback in this browser. Please try again."); return; }
    const activity = { id: `${id}-community-${Date.now()}`, type: "community" as const, description: success, createdAt: new Date().toISOString() };
    const nextIssues = issues.map((item) => item.id === id ? { ...item, confirmationCount: kind === "resolution-suggestion" ? item.confirmationCount : item.confirmationCount + 1, updatedAt: activity.createdAt, activities: [...item.activities, activity] } : item);
    if (!saveIssues(nextIssues)) { writeFeedback(current); setMessage("Could not save the feedback in this browser. Please try again."); return; }
    setFeedback(updatedFeedback);
    setMessage(success);
  };

  const reportIncorrect = () => {
    if (!flagText.trim()) return;
    addFeedback("still-happening", `Information concern noted: ${flagText.trim()}`);
    setFlagText(""); setFlagOpen(false);
  };

  if (!issue) return <SiteFrame compact><div className="page-gutter py-20"><PageHeading title="Loading this report…" /></div></SiteFrame>;

  const stages = ["Reported", "Under Review", "Assigned", "In Progress", "Resolved"];
  const recordedStatuses = issue.activities.filter((item) => item.type === "status" && item.newStatus).map((item) => item.newStatus);
  if (!recordedStatuses.includes("Reported")) recordedStatuses.unshift("Reported");
  const confirmedAlready = (feedback[id] ?? []).includes("confirm");
  const stillAlready = (feedback[id] ?? []).includes("still-happening");
  const resolutionAlready = (feedback[id] ?? []).includes("resolution-suggestion");

  return <SiteFrame compact>
    <div className="page-gutter py-8 sm:py-10">
      <Link to="/explore" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />Back to reports</Link>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.65fr)_minmax(260px,0.85fr)]">
        <article>
          <DemoNotice />
          <div className="mt-4 flex flex-wrap items-center gap-2"><span className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">{issue.id}</span><CategoryIcon category={issue.category} /><StatusPill status={issue.status} /><SeverityLabel severity={issue.severity} /></div>
          <h1 className="mt-5 font-display text-3xl font-semibold leading-tight sm:text-4xl">{issue.title}</h1>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground"><span className="inline-flex items-center gap-1"><MapPin className="size-3.5" />{issue.locality}{issue.landmark ? ` · ${issue.landmark}` : ""}</span><span className="inline-flex items-center gap-1"><Clock3 className="size-3.5" />Reported {new Date(issue.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span></div>
          {issue.imageUrl ? <img alt={`Photo for ${issue.title}`} src={issue.imageUrl} className="mt-7 max-h-[430px] w-full border border-border object-cover" /> : <div className="issue-cover mt-7 grid min-h-52 place-items-center border border-border text-civic-forest"><div className="flex items-center gap-3"><CategoryIcon category={issue.category} /><span className="text-sm font-medium">{issue.category} · {issue.locality}</span></div></div>}
          <div className="mt-7"><h2 className="font-display text-xl font-semibold">What was noticed</h2><p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground">{issue.description}</p></div>
          <div className="mt-8 border-t border-border pt-7"><h2 className="font-display text-xl font-semibold">Report timeline</h2><p className="mt-2 text-xs text-muted-foreground">Only recorded sample updates appear here. Unreached stages have no recorded date.</p>
            <ol className="mt-6 space-y-0">{stages.map((stage, index) => {
              const matching = issue.activities.filter((activity) => activity.newStatus === stage);
              const isCurrent = stage === issue.status;
              const complete = recordedStatuses.includes(stage as Issue["status"]);
              return <li key={stage} className="relative grid grid-cols-[24px_1fr] gap-4 pb-6 last:pb-0"><span aria-hidden="true" className={`relative z-10 grid size-6 place-items-center rounded-full border ${complete ? "border-civic-forest bg-civic-forest text-primary-foreground" : "border-border bg-background text-muted-foreground"}`}>{complete ? <Check className="size-3.5" /> : <span className="size-1.5 rounded-full bg-current" />}{index < stages.length - 1 && <span className="absolute left-1/2 top-6 h-[calc(100%+1px)] w-px -translate-x-1/2 bg-border" />}</span><div><div className="flex flex-wrap items-center gap-2"><h3 className={`text-sm font-semibold ${complete ? "text-foreground" : "text-muted-foreground"}`}>{stage}</h3>{isCurrent && <span className="text-[10px] font-semibold uppercase tracking-[0.04em] text-civic-forest">Current</span>}</div>{matching.map((item) => <p key={item.id} className="mt-1 text-xs text-muted-foreground">{item.description} · {new Date(item.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>)}{!complete && <p className="mt-1 text-xs text-muted-foreground">No update recorded</p>}</div></li>;
            })}</ol>
          </div>
          <div className="mt-9 border-t border-border pt-7"><div className="flex items-baseline justify-between gap-4"><h2 className="font-display text-xl font-semibold">Community feedback</h2><span className="text-sm tabular-nums text-muted-foreground">{issue.confirmationCount} confirmations</span></div><p className="mt-2 text-sm leading-6 text-muted-foreground">Share whether you’ve seen this issue or if it may have been addressed. Community feedback does not change the recorded report status.</p>
            <div className="mt-5 flex flex-wrap gap-2"><Button variant={confirmedAlready ? "secondary" : "outline"} disabled={confirmedAlready} onClick={() => addFeedback("confirm", "You confirmed this issue in the demo.")}><Check />{confirmedAlready ? "Confirmed" : "Confirm this issue"}</Button><Button variant={stillAlready ? "secondary" : "outline"} disabled={stillAlready} onClick={() => addFeedback("still-happening", "You noted that this issue is still happening.")}>{stillAlready ? "Still happening · noted" : "Still happening"}</Button><Button variant={resolutionAlready ? "secondary" : "outline"} disabled={resolutionAlready} onClick={() => addFeedback("resolution-suggestion", "Your community resolution suggestion was recorded for review.")}>{resolutionAlready ? "Suggestion recorded" : "Suggest resolved"}</Button></div>
            <p aria-live="polite" className="mt-3 min-h-5 text-xs text-civic-forest">{message}</p>
          </div>
        </article>

        <aside className="space-y-6">
          <section className="border border-border bg-background p-5"><h2 className="font-display text-base font-semibold">Location preview</h2><div className="issue-map-mini mt-4 grid h-40 place-items-center border border-border"><span className="map-locality-label">{issue.locality}</span><MapPin className="size-7 text-civic-forest" fill="currentColor" /></div><p className="mt-3 text-xs leading-5 text-muted-foreground">Illustrative location in the Chennai sample area. Coordinates are not verified GPS data.</p></section>
          <section className="border-y border-border py-5"><h2 className="font-display text-base font-semibold">Suggested routing</h2><p className="mt-2 text-xs text-muted-foreground">Illustrative destination, not a confirmed assignment</p><p className="mt-3 text-sm font-medium">{issue.departmentSuggestion}</p><div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"><ShieldAlert className="size-4 text-civic-amber" />Severity: <SeverityLabel severity={issue.severity} /></div></section>
          <section className="border-y border-border py-5"><h2 className="font-display text-base font-semibold">Activity</h2><div className="mt-3 space-y-3">{issue.activities.slice().reverse().slice(0, 4).map((item) => <div key={item.id} className="flex gap-3 text-xs leading-5"><span className={`mt-1 size-2 shrink-0 rounded-full ${item.type === "status" ? "bg-civic-forest" : "bg-civic-moss"}`} /><div><p>{item.description}</p><p className="text-muted-foreground">{new Date(item.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p></div></div>)}</div></section>
          <section className="border border-civic-concrete bg-secondary/50 p-5"><h2 className="flex items-center gap-2 font-display text-sm font-semibold"><MessageSquareWarning className="size-4 text-civic-moss" />Incorrect information?</h2><p className="mt-2 text-xs leading-5 text-muted-foreground">Flag a detail for the demo record. This does not change the report.</p>{!flagOpen ? <Button variant="link" size="sm" className="mt-2 h-auto p-0 text-civic-forest" onClick={() => setFlagOpen(true)}>Report incorrect information <ArrowRight /></Button> : <div className="mt-3 space-y-2"><textarea value={flagText} onChange={(event) => setFlagText(event.target.value)} aria-label="Describe the incorrect information" rows={3} className="w-full border border-input bg-background p-2 text-xs" placeholder="What should be reviewed?" /><div className="flex gap-2"><Button size="sm" onClick={reportIncorrect} disabled={!flagText.trim()}>Send note</Button><Button size="sm" variant="ghost" onClick={() => setFlagOpen(false)}>Cancel</Button></div></div>}</section>
          <div className="text-xs text-muted-foreground">Status key: {statusSlug(issue.status).replaceAll("-", " ")}. Community suggestions are separate from administrative status changes.</div>
        </aside>
      </div>
    </div>
  </SiteFrame>;
}