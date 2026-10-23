import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ImagePlus, MapPin, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DemoNotice, IssueLink, PageHeading, SiteFrame } from "@/components/civic";
import {
  categories, coordinatesForLocality, departmentForCategory, demoLocalities, isDuplicate, readIssues,
  severities, writeIssues, type Category, type Issue, type Severity,
} from "@/lib/civic-data";
import { describeStepErrors, imageValidationError, isCategory, isSeverity, locationStepErrors } from "@/lib/report-flow";

export const Route = createFileRoute("/report")({
  head: () => ({ meta: [
    { title: "Report a civic issue | Surround 360" },
    { name: "description", content: "Share a simulated civic issue report in a few simple steps." },
    { property: "og:title", content: "Report a civic issue | Surround 360" },
    { property: "og:description", content: "Share what you noticed and follow the report in the Surround 360 demo." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: ReportPage,
});

function ReportPage() {
  const navigate = useNavigate({ from: "/report" });
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category | "">("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState<Severity | "">("");
  const [locality, setLocality] = useState("");
  const [landmark, setLandmark] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageError, setImageError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ReturnType<typeof describeStepErrors>>({});
  const [duplicate, setDuplicate] = useState<Issue>();
  const [created, setCreated] = useState<Issue>();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const submittedRef = useRef(false);

  const draft = useMemo(
    () => ({ title, category, description, severity, locality, landmark }),
    [category, description, landmark, locality, severity, title],
  );
  const duplicateCandidate = useMemo(
    () => category && locality.trim() && title.trim().length > 4 ? isDuplicate(readIssues(), category, locality, title) : undefined,
    [category, locality, title],
  );

  useEffect(() => {
    if (!created) return;
    const timer = window.setTimeout(() => void navigate({ to: "/issues/$id", params: { id: created.id } }), 2500);
    return () => window.clearTimeout(timer);
  }, [created, navigate]);

  const onChooseImage = (file?: File) => {
    setImageError("");
    if (!file) return;
    const error = imageValidationError(file);
    if (error) { setImageError(error); return; }
    const reader = new FileReader();
    reader.onload = () => setImageUrl(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => setImageError("That image could not be previewed. Please try another one.");
    reader.readAsDataURL(file);
  };

  const goNext = () => {
    const errors = describeStepErrors(draft);
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
    setStep(1);
  };

  const review = () => {
    const errors = locationStepErrors(draft);
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
    if (category) setDuplicate(isDuplicate(readIssues(), category, locality, title));
    setStep(2);
  };

  const submit = () => {
    if (submittedRef.current || saving) return;
    const errors = { ...describeStepErrors(draft), ...locationStepErrors(draft) };
    if (Object.keys(errors).length) { setFieldErrors(errors); setStep(errors.locality ? 1 : 0); return; }
    submittedRef.current = true;
    setSaving(true);
    const currentIssues = readIssues();
    const highest = currentIssues.reduce((max, issue) => Math.max(max, Number(issue.id.replace("CG-", "")) || 0), 1000);
    const id = `CG-${highest + 1}`;
    const now = new Date().toISOString();
    const { mapX, mapY } = coordinatesForLocality(locality);
    const nextIssue: Issue = {
      id, title: title.trim(), description: description.trim(), category: category as Category, severity: severity as Severity,
      status: "Reported", locality: locality.trim(), landmark: landmark.trim(),
      latitude: 13.0827, longitude: 80.2707, mapX, mapY,
      ...(imageUrl ? { imageUrl } : {}), reporterId: "demo-user",
      departmentSuggestion: departmentForCategory(category as Category),
      confirmationCount: 0, createdAt: now, updatedAt: now,
      activities: [{ id: `${id}-reported`, type: "status", description: "Report received in the Surround 360 demo", createdAt: now, newStatus: "Reported" }],
    };
    const saved = writeIssues([nextIssue, ...currentIssues]);
    setSaving(false);
    if (!saved) { submittedRef.current = false; setFieldErrors({}); setSaveError("This browser could not save your report. Check available browser storage and try again."); return; }
    setDuplicate(undefined);
    setCreated(nextIssue);
  };


  return <SiteFrame compact>
    <div className="page-gutter max-w-4xl py-10 sm:py-14">
      {!created ? <>
        <div className="mb-8"><DemoNotice /><div className="mt-5"><PageHeading eyebrow="A community demo" title="Report something that needs attention." description="Share what you noticed. Include enough detail for someone else to understand the problem." /></div></div>
        <div className="mb-8 grid grid-cols-3 border-y border-border py-4">
          {["Describe", "Location", "Review"].map((label, index) => <div key={label} className={`flex items-center gap-2 text-xs sm:text-sm ${step === index ? "font-semibold text-civic-forest" : step > index ? "text-civic-forest" : "text-muted-foreground"}`}><span className={`grid size-6 place-items-center border text-[10px] ${step >= index ? "border-civic-forest bg-civic-forest text-primary-foreground" : "border-border"}`}>{step > index ? <Check className="size-3.5" /> : `0${index + 1}`}</span>{label}</div>)}
        </div>

        {saveError && <p role="alert" className="mb-6 border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{saveError}</p>}
        {step === 0 && <div className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <label htmlFor="report-title" className="block text-sm font-medium">Issue title <span className="text-destructive">*</span></label>
              <Input id="report-title" aria-invalid={Boolean(fieldErrors.title)} maxLength={90} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Water leaking onto the roadside" />
              {fieldErrors.title && <p role="alert" className="text-xs text-destructive">{fieldErrors.title}</p>}
            </div>
            <div className="space-y-2">
              <label htmlFor="report-category" className="block text-sm font-medium">Category <span className="text-destructive">*</span></label>
              <select id="report-category" aria-invalid={Boolean(fieldErrors.category)} value={category} onChange={(event) => setCategory(isCategory(event.target.value) ? event.target.value : "")} className="flex h-10 w-full border border-input bg-background px-3 text-sm">
                <option value="">Choose a category</option>{categories.map((item) => <option key={item}>{item}</option>)}
              </select>
              {fieldErrors.category && <p role="alert" className="text-xs text-destructive">{fieldErrors.category}</p>}
            </div>
            <div className="space-y-2">
              <label htmlFor="report-severity" className="block text-sm font-medium">Severity <span className="text-destructive">*</span></label>
              <select id="report-severity" aria-invalid={Boolean(fieldErrors.severity)} value={severity} onChange={(event) => setSeverity(isSeverity(event.target.value) ? event.target.value : "")} className="flex h-10 w-full border border-input bg-background px-3 text-sm">
                <option value="">Choose severity</option>{severities.map((item) => <option key={item}>{item}</option>)}
              </select>
              {fieldErrors.severity ? <p role="alert" className="text-xs text-destructive">{fieldErrors.severity}</p> : <span className="block text-xs text-muted-foreground">Choose based on the effect you can observe.</span>}
            </div>
          </div>
          <div className="space-y-2">
            <label htmlFor="report-description" className="block text-sm font-medium">What did you notice? <span className="text-destructive">*</span></label>
            <Textarea id="report-description" aria-invalid={Boolean(fieldErrors.description)} value={description} onChange={(event) => setDescription(event.target.value)} maxLength={800} rows={5} placeholder="Describe what is happening and where it can be seen." />
            <div className="flex justify-between text-xs">
              {fieldErrors.description ? <span role="alert" className="text-destructive">{fieldErrors.description}</span> : <span />}
              <span className="text-muted-foreground">{description.length}/800</span>
            </div>
          </div>
          <div className="flex justify-between border-t border-border pt-5"><Button variant="ghost" asChild><Link to="/explore">Check existing reports</Link></Button><Button onClick={goNext}>Add location <ArrowRight /></Button></div>
        </div>}

        {step === 1 && <div className="space-y-7">
          <div><h2 className="font-display text-xl font-semibold">Add evidence <span className="text-sm font-normal text-muted-foreground">(optional)</span></h2><p className="mt-2 text-sm text-muted-foreground">Choose one image up to 2 MB. The preview stays in this browser and is never uploaded.</p></div>
          {imageUrl ? <div className="relative max-w-md border border-border"><img alt="Your selected report evidence" src={imageUrl} className="max-h-72 w-full object-cover" /><Button aria-label="Remove selected image" variant="secondary" size="icon" className="absolute right-2 top-2" onClick={() => setImageUrl("")}><Trash2 /></Button></div> : <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center gap-3 border border-dashed border-border bg-background text-sm text-muted-foreground transition-colors hover:bg-muted/50"><ImagePlus className="size-6 text-civic-moss" /><span>Choose an image (JPG, PNG, WebP, or GIF)</span><input aria-label="Choose a report image" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" type="file" onChange={(event) => { onChooseImage(event.target.files?.[0]); event.target.value = ""; }} /></label>}
          {imageError && <p role="alert" className="text-sm text-destructive">{imageError}</p>}
          <div><h2 className="font-display text-xl font-semibold">Where did you see it?</h2><p className="mt-2 text-sm text-muted-foreground">Choose a sample locality or enter an area name. We won’t request your GPS location.</p></div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="report-locality" className="block text-sm font-medium">Locality or area <span className="text-destructive">*</span></label>
              <Input id="report-locality" aria-invalid={Boolean(fieldErrors.locality)} list="demo-localities" value={locality} onChange={(event) => setLocality(event.target.value)} placeholder="e.g. Adyar" />
              <datalist id="demo-localities">{demoLocalities.map((name) => <option key={name} value={name} />)}</datalist>
              {fieldErrors.locality && <p role="alert" className="text-xs text-destructive">{fieldErrors.locality}</p>}
            </div>
            <div className="space-y-2">
              <label htmlFor="report-landmark" className="block text-sm font-medium">Nearby landmark <span className="text-xs font-normal text-muted-foreground">(optional)</span></label>
              <Input id="report-landmark" value={landmark} onChange={(event) => setLandmark(event.target.value)} placeholder="Street, landmark, or crossing" />
            </div>
          </div>
          {duplicateCandidate && <div className="border-l-2 border-civic-amber bg-secondary/60 p-4"><p className="text-sm font-semibold">An issue like this may already have been reported.</p><IssueLink issue={duplicateCandidate} /><p className="text-xs text-muted-foreground">You can view it or continue with a separate report.</p></div>}
          <div className="flex justify-between border-t border-border pt-5"><Button variant="outline" onClick={() => { setFieldErrors({}); setStep(0); }}><ArrowLeft /> Back</Button><Button onClick={review}>Review report <ArrowRight /></Button></div>
        </div>}

        {step === 2 && <div className="space-y-6">
          <h2 className="font-display text-xl font-semibold">Review your report</h2>
          <div className="border-y border-border divide-y divide-border">
            {[["Title", title], ["Category", category], ["Severity", severity], ["Description", description], ["Locality", locality], ["Landmark", landmark || "Not provided"]].map(([label, value]) => <div key={label} className="grid gap-1 py-4 sm:grid-cols-[150px_1fr]"><span className="text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">{label}</span><span className="text-sm leading-6">{value}</span></div>)}
          </div>
          {imageUrl && <img alt="Selected report evidence" src={imageUrl} className="max-h-56 w-full object-cover sm:max-w-sm" />}
          {duplicate && <div className="border-l-2 border-civic-amber bg-secondary/60 p-4"><p className="text-sm font-semibold">A similar sample report exists.</p><IssueLink issue={duplicate} /><p className="text-xs text-muted-foreground">Continuing creates a separate report; reports are never merged.</p></div>}
          <p className="border-l-2 border-civic-moss bg-secondary/50 p-4 text-sm leading-6 text-muted-foreground">This report is saved in this browser’s Surround 360 demo. It is not submitted to a government authority.</p>
          <div className="flex justify-between border-t border-border pt-5"><Button variant="outline" onClick={() => { setFieldErrors({}); setStep(1); }}><ArrowLeft /> Back to edit</Button><Button onClick={submit} disabled={saving}>{saving ? "Saving…" : "Submit report"} {!saving && <ArrowRight />}</Button></div>
        </div>}
      </> : <div className="py-14 sm:py-20">
        <div className="mb-8 grid size-14 place-items-center rounded-full bg-accent text-civic-forest"><Check className="size-7" /></div>
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-civic-forest">Saved in this browser</p>
        <h1 className="mt-3 max-w-xl font-display text-3xl font-semibold sm:text-4xl">Your report has been recorded.</h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">Your reference ID is <strong className="text-foreground">{created?.id}</strong>. Opening your report…</p>
        <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground"><MapPin className="size-4" />This report has not been automatically submitted to a government authority.</p>
        <div className="mt-8 flex flex-wrap gap-3"><Button onClick={() => created && void navigate({ to: "/issues/$id", params: { id: created.id } })}>View my report now <ArrowRight /></Button><Button asChild variant="outline"><Link to="/dashboard">My activity</Link></Button></div>
      </div>}
    </div>
  </SiteFrame>;
}
