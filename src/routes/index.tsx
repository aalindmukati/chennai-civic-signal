import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDownRight, ArrowRight, ClipboardList, MapPin, ShieldCheck } from "lucide-react";

import chennaiStreet from "@/assets/chennai-civic-street.jpg";
import { Button } from "@/components/ui/button";
import { CategoryIcon, DemoNotice, IssueLink, PageHeading, SiteFrame } from "@/components/civic";
import { categories, countByCategory, type Category } from "@/lib/civic-data";
import { useCivicIssues } from "@/lib/civic-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Surround 360 — Report civic issues. Improve your community." },
      { name: "description", content: "Report public infrastructure and environmental issues, explore community reports, and follow progress toward cleaner, safer neighborhoods." },
      { property: "og:title", content: "Surround 360 — Report civic issues. Improve your community." },
      { property: "og:description", content: "See it. Report it. Track it. A clearer way to care for the places we share." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { issues } = useCivicIssues();
  const open = issues.filter((issue) => !["Resolved"].includes(issue.status)).length;
  const reviewing = issues.filter((issue) => issue.status === "Under Review").length;
  const resolved = issues.filter((issue) => issue.status === "Resolved").length;
  const confirmations = issues.reduce((sum, issue) => sum + issue.confirmationCount, 0);
  const featured = ["CG-1042", "CG-1041", "CG-1040", "CG-1035"].map((id) => issues.find((issue) => issue.id === id)).filter((issue) => issue !== undefined);
  const categoryTotals = categories.map((category) => ({ category, count: countByCategory(issues, category) })).filter((item) => item.count > 0).sort((a, b) => b.count - a.count);
  const maxCategoryCount = Math.max(1, ...categoryTotals.map((item) => item.count));

  return <SiteFrame>
    <section className="page-gutter grid gap-10 pb-14 pt-12 md:grid-cols-[0.95fr_1.05fr] md:items-center md:gap-12 md:pb-20 md:pt-16">
      <div className="max-w-xl">
        <p className="mb-6 text-xs font-semibold uppercase tracking-[0.1em] text-civic-forest">A better way to care for our cities</p>
        <h1 className="font-display text-[42px] font-semibold leading-[1.08] text-civic-ink sm:text-5xl lg:text-[60px]">The problems around us shouldn’t go unnoticed.</h1>
        <p className="mt-6 max-w-lg text-base leading-7 text-muted-foreground">From leaking water pipes to blocked drains, report the problems you see, follow their progress, and help your community move toward cleaner, safer public spaces.</p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button asChild size="lg"><Link to="/report">Report an issue <ArrowRight /></Link></Button>
          <Button asChild variant="outline" size="lg"><Link to="/explore">Explore nearby issues <MapPin /></Link></Button>
        </div>
        <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"><ShieldCheck className="size-4 text-civic-moss" />One place to report. One clearer path to resolution.</p>
      </div>
      <div className="relative min-h-[360px] overflow-hidden sm:min-h-[450px]">
        <img src={chennaiStreet} alt="A Chennai neighborhood street with water flowing from a roadside pipe" width={1536} height={1024} fetchPriority="high" className="absolute inset-0 size-full object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-t from-civic-ink/70 via-transparent to-civic-ink/10" />
        <div className="absolute left-5 top-5 border border-background/60 bg-background/90 px-3 py-2 text-[10px] font-semibold tracking-[0.08em] text-civic-ink">SAMPLE REPORT · CG-1042</div>
        <div className="absolute inset-x-0 bottom-0 p-6 text-primary-foreground sm:p-8">
          <div className="mb-3 flex items-center gap-2 text-xs font-medium text-primary-foreground/80"><span className="size-1.5 rounded-full bg-primary-foreground" />SIMULATED COMMUNITY REPORT</div>
          <h2 className="font-display text-2xl font-semibold">Water leaking onto the roadside</h2>
          <p className="mt-2 text-sm text-primary-foreground/85">Adyar · Reported recently · Under review</p>
          <Link to="/issues/$id" params={{ id: "CG-1042" }} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary-foreground underline decoration-primary-foreground/50 underline-offset-4">View sample report <ArrowRight className="size-4" /></Link>
        </div>
      </div>
    </section>

    <section aria-label="Simulated civic activity" className="border-y border-border bg-background">
      <div className="page-gutter grid grid-cols-2 gap-x-5 sm:grid-cols-4">
        {[[open, "Open issues"], [reviewing, "Under review"], [resolved, "Resolved"], [confirmations, "Community confirmations"]].map(([value, label]) => <div className="border-r border-border py-5 last:border-r-0 sm:py-6" key={label as string}>
          <p className="font-display text-2xl font-semibold tabular-nums text-civic-ink sm:text-3xl">{value}</p><p className="mt-1 text-xs text-muted-foreground sm:text-sm">{label}</p>
        </div>)}
      </div>
      <div className="page-gutter pb-4"><DemoNotice /></div>
    </section>

    <section className="page-gutter py-16 sm:py-20">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <PageHeading as="h2" eyebrow="Browse by issue" title="Small problems. Real consequences." description="Find an issue category, report what you see, or check whether someone has already raised it." />
        <Button variant="ghost" asChild><Link to="/explore">All reports <ArrowRight /></Link></Button>
      </div>
      <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category: Category) => <Link key={category} to="/explore" search={{ category }} className="group flex items-center gap-3 border-t border-border py-4 transition-colors hover:text-civic-forest">
          <CategoryIcon category={category} /><span className="flex-1 text-sm font-medium">{category}</span><span className="text-xs tabular-nums text-muted-foreground">{countByCategory(issues, category)}</span><ArrowRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </Link>)}
      </div>
    </section>

    <section id="how-it-works" className="border-y border-border bg-secondary/50">
      <div className="page-gutter grid gap-10 py-16 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-5"><PageHeading as="h2" eyebrow="A clearer path" title="From noticing to following up." description="No need to know which department handles it. Start with what you see." /><ArrowDownRight className="hidden size-10 text-civic-moss md:block" /></div>
        <div className="grid gap-0 md:grid-cols-3">
          {[["01", "Notice it", "Spot a problem in your neighborhood and capture a photograph."], ["02", "Report it", "Add the location and a few details. Surround 360 helps organize the report."], ["03", "Follow it", "Track status updates and contribute community confirmations."]].map(([number, title, body]) => <article key={number} className="border-t border-civic-moss/40 py-6 md:border-r md:px-7 md:first:pl-0 md:last:border-r-0 md:last:pr-0"><span className="font-display text-sm font-semibold text-civic-forest">{number}</span><h3 className="mt-5 font-display text-xl font-semibold">{title}</h3><p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">{body}</p></article>)}
        </div>
      </div>
    </section>

    <section className="page-gutter py-16 sm:py-20">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><DemoNotice /><h2 className="mt-4 font-display text-3xl font-semibold">Reports from the community</h2><p className="mt-2 text-sm text-muted-foreground">A sample of issues in the simulated Chennai dataset.</p></div><Button variant="ghost" asChild><Link to="/explore">Explore all issues <ArrowRight /></Link></Button></div>
      <div className="grid gap-x-8 md:grid-cols-2">{featured.map((issue) => <IssueLink key={issue.id} issue={issue} />)}</div>
    </section>

    <section id="community-impact" className="border-y border-border bg-secondary/50">
      <div className="page-gutter grid gap-12 py-16 md:grid-cols-[0.85fr_1.15fr] md:items-center md:py-20">
        <div><p className="text-xs font-semibold uppercase tracking-[0.08em] text-civic-forest">Community impact</p><h2 className="mt-4 max-w-md font-display text-3xl font-semibold leading-tight sm:text-4xl">Better visibility. Better decisions.</h2><p className="mt-5 max-w-lg text-sm leading-7 text-muted-foreground">Repeated reports can help reveal where maintenance may be needed, improve coordination, and help communities understand whether issues are being addressed. This view uses sample records only.</p><Button asChild variant="outline" className="mt-7"><Link to="/explore">Explore the reports <ArrowRight /></Link></Button></div>
        <div className="border-y border-border bg-background px-5 sm:px-8">
          <div className="flex items-center justify-between border-b border-border py-4"><h3 className="font-display text-base font-semibold">Reports by category</h3><span className="text-[10px] font-semibold tracking-[0.08em] text-muted-foreground">SAMPLE DATA</span></div>
          <div className="space-y-4 py-5">{categoryTotals.slice(0, 6).map(({ category, count }) => <div key={category} className="grid grid-cols-[minmax(115px,1fr)_2fr_24px] items-center gap-3 text-xs sm:grid-cols-[160px_1fr_28px]"><span className="truncate text-muted-foreground">{category}</span><div className="h-2 bg-muted"><div className="h-full bg-civic-forest" style={{ width: `${Math.max(8, count / maxCategoryCount * 100)}%` }} /></div><span className="text-right tabular-nums text-foreground">{count}</span></div>)}</div>
          <div className="border-t border-border py-3"><DemoNotice /></div>
        </div>
      </div>
    </section>

    <section className="page-gutter py-16 sm:py-20"><div className="flex flex-col justify-between gap-8 border-b border-border pb-12 sm:flex-row sm:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.08em] text-civic-forest">Start close to home</p><h2 className="mt-3 max-w-xl font-display text-3xl font-semibold sm:text-4xl">Seen something that needs attention?</h2><p className="mt-4 text-sm text-muted-foreground">Start with one report. Help make your surroundings better.</p></div><div className="flex flex-wrap gap-3"><Button asChild><Link to="/report">Report an issue <ArrowRight /></Link></Button><Button asChild variant="outline"><Link to="/explore">Explore the map <MapPin /></Link></Button></div></div></section>
    <div className="sr-only"><ClipboardList aria-hidden="true" /></div>
  </SiteFrame>;
}