export const categories = [
  "Water & Leakage",
  "Waste & Garbage",
  "Drainage",
  "Roads & Footpaths",
  "Streetlights",
  "Trees & Green Spaces",
  "Public Hygiene",
  "Other Hazards",
] as const;

export type Category = (typeof categories)[number];
export const severities = ["Low", "Medium", "High", "Critical"] as const;
export type Severity = (typeof severities)[number];
export const statuses = ["Reported", "Under Review", "Assigned", "In Progress", "Resolved", "Reopened"] as const;
export type IssueStatus = (typeof statuses)[number];

export interface IssueActivity {
  id: string;
  type: "status" | "community";
  previousStatus?: IssueStatus;
  newStatus?: IssueStatus;
  description: string;
  createdAt: string;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: Category;
  severity: Severity;
  status: IssueStatus;
  locality: string;
  landmark: string;
  latitude: number;
  longitude: number;
  mapX: number;
  mapY: number;
  imageUrl?: string;
  reporterId: string;
  departmentSuggestion: string;
  confirmationCount: number;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  activities: IssueActivity[];
}

const activity = (id: string, type: IssueActivity["type"], description: string, createdAt: string, previousStatus?: IssueStatus, newStatus?: IssueStatus): IssueActivity => ({
  id,
  type,
  description,
  createdAt,
  ...(previousStatus ? { previousStatus } : {}),
  ...(newStatus ? { newStatus } : {}),
});

const sample = (
  id: string, title: string, description: string, category: Category, severity: Severity, status: IssueStatus,
  locality: string, landmark: string, mapX: number, mapY: number, daysAgo: number,
  confirmationCount: number, departmentSuggestion: string, reporterId = "community",
  activities: IssueActivity[] = [],
): Issue => {
  const createdAt = new Date(Date.UTC(2026, 9, 18 - daysAgo, 8 + (Number(id.slice(-1)) % 8), 15)).toISOString();
  return {
    id, title, description, category, severity, status, locality, landmark, mapX, mapY,
    latitude: 13.0827 + (50 - mapY) * 0.0011,
    longitude: 80.2707 + (mapX - 50) * 0.0011,
    reporterId, departmentSuggestion, confirmationCount, createdAt,
    updatedAt: activities.at(-1)?.createdAt ?? createdAt,
    ...(status === "Resolved" ? { resolvedAt: activities.at(-1)?.createdAt ?? createdAt } : {}),
    activities,
  };
};

export const seedIssues: Issue[] = [
  sample("CG-1042", "Water leaking onto the roadside", "A steady leak is flowing from a roadside pipe and collecting beside the footpath.", "Water & Leakage", "Medium", "Under Review", "Adyar", "Near Adyar signal", 34, 36, 1, 12, "Water Supply Department", "demo-user", [activity("a-1042", "status", "Report received for review", "2026-10-18T09:00:00.000Z", "Reported", "Under Review")]),
  sample("CG-1041", "Drain blocked after heavy rain", "Leaves and litter are stopping water from draining at the street corner.", "Drainage", "High", "In Progress", "Besant Nagar", "Elliot's Beach approach", 72, 25, 2, 18, "Drainage & Sanitation Department", "community", [activity("a-1041-1", "status", "Report checked", "2026-10-16T12:00:00.000Z", "Reported", "Under Review"), activity("a-1041-2", "status", "Maintenance work recorded", "2026-10-17T10:00:00.000Z", "Under Review", "In Progress")]),
  sample("CG-1040", "Garbage gathering beside public bin", "Waste has built up around a full public bin along the walking route.", "Waste & Garbage", "Medium", "Reported", "Mylapore", "Near Kapaleeshwarar temple", 42, 57, 3, 9, "Waste Management Department"),
  sample("CG-1039", "Streetlight out at crossing", "The light at this crossing has not turned on after dusk.", "Streetlights", "High", "Assigned", "T. Nagar", "Usman Road crossing", 55, 67, 4, 7, "Street Lighting Department", "community", [activity("a-1039", "status", "Suggested route noted for this report", "2026-10-15T14:30:00.000Z", "Reported", "Assigned")]),
  sample("CG-1038", "Pothole forming near bus stop", "A pothole is widening near the edge of the lane where buses pull in.", "Roads & Footpaths", "High", "In Progress", "Anna Nagar", "Shanti Colony bus stop", 20, 22, 5, 14, "Roads & Public Works Department", "demo-user", [activity("a-1038-1", "status", "Report checked", "2026-10-14T12:00:00.000Z", "Reported", "Under Review"), activity("a-1038-2", "status", "Work in progress noted", "2026-10-16T11:00:00.000Z", "Under Review", "In Progress")]),
  sample("CG-1037", "Fallen branch blocking footpath", "A fallen branch is partially blocking the footpath after strong winds.", "Trees & Green Spaces", "Medium", "Resolved", "Velachery", "Gandhi Road park entrance", 78, 70, 8, 6, "Parks & Horticulture Department", "community", [activity("a-1037-1", "status", "Report reviewed", "2026-10-11T13:00:00.000Z", "Reported", "Under Review"), activity("a-1037-2", "status", "Issue marked resolved in demo records", "2026-10-14T15:00:00.000Z", "In Progress", "Resolved")]),
  sample("CG-1036", "Stagnant water near playground", "Water remains pooled by the playground gate several days after rain.", "Drainage", "Medium", "Under Review", "Nungambakkam", "Playground on College Road", 45, 39, 6, 11, "Drainage & Sanitation Department", "community", [activity("a-1036", "status", "Report received for review", "2026-10-13T10:00:00.000Z", "Reported", "Under Review")]),
  sample("CG-1035", "Open manhole beside the footpath", "A cover is missing beside a busy walking route. Please use care nearby.", "Other Hazards", "Critical", "Under Review", "Royapettah", "Near the hospital entrance", 37, 48, 1, 21, "Roads & Public Works Department", "demo-user", [activity("a-1035", "status", "Safety report flagged for review", "2026-10-18T08:00:00.000Z", "Reported", "Under Review")]),
  sample("CG-1034", "Public tap continues to drip", "Water continues to drip from the tap after it has been turned off.", "Water & Leakage", "Low", "Resolved", "Adyar", "Market street public tap", 29, 43, 10, 5, "Water Supply Department", "community", [activity("a-1034-1", "status", "Report reviewed", "2026-10-10T11:00:00.000Z", "Reported", "Under Review"), activity("a-1034-2", "status", "Issue marked resolved in demo records", "2026-10-13T16:00:00.000Z", "In Progress", "Resolved")]),
  sample("CG-1033", "Overflowing waste collection point", "Loose waste is spreading beyond the collection point onto the road.", "Waste & Garbage", "High", "Reported", "Perambur", "Perambur railway approach", 23, 76, 2, 15, "Waste Management Department"),
  sample("CG-1032", "Footpath tiles are uneven", "Several lifted tiles create a trip hazard along the shaded footpath.", "Roads & Footpaths", "Medium", "Under Review", "Mylapore", "Luz Church Road", 50, 54, 7, 8, "Roads & Public Works Department", "community", [activity("a-1032", "status", "Report received for review", "2026-10-12T13:00:00.000Z", "Reported", "Under Review")]),
  sample("CG-1031", "Drain opening covered with litter", "Plastic packaging and leaves are covering the storm drain inlet.", "Drainage", "Low", "Resolved", "T. Nagar", "Ranganathan Street side lane", 60, 61, 12, 4, "Drainage & Sanitation Department", "community", [activity("a-1031", "status", "Issue marked resolved in demo records", "2026-10-12T10:00:00.000Z", "In Progress", "Resolved")]),
  sample("CG-1030", "Streetlight flickering near park", "The lamp switches on and off along the park walking path.", "Streetlights", "Medium", "Reported", "Anna Nagar", "Tower Park west gate", 17, 28, 3, 3, "Street Lighting Department"),
  sample("CG-1029", "Waste left beside bus shelter", "Discarded packaging and bags have accumulated beside the shelter.", "Waste & Garbage", "Low", "Under Review", "Velachery", "Vijayanagar bus shelter", 75, 77, 6, 10, "Waste Management Department", "community", [activity("a-1029", "status", "Report received for review", "2026-10-13T12:00:00.000Z", "Reported", "Under Review")]),
  sample("CG-1028", "Water pooling beside the curb", "A small leak appears to be creating a pool along the curb.", "Water & Leakage", "Medium", "Reported", "Adyar", "Near Adyar signal", 31, 39, 5, 2, "Water Supply Department"),
  sample("CG-1027", "Uncollected litter at park edge", "Litter has gathered along the edge of the public green space.", "Public Hygiene", "Low", "Reported", "Nungambakkam", "Valluvar Kottam garden edge", 48, 30, 9, 3, "Public Health & Sanitation Department"),
  sample("CG-1026", "Tree guard damaged on sidewalk", "A damaged tree guard leaves the planting area exposed on the sidewalk.", "Trees & Green Spaces", "Low", "Resolved", "Besant Nagar", "2nd Avenue planting strip", 68, 30, 11, 4, "Parks & Horticulture Department", "community", [activity("a-1026", "status", "Issue marked resolved in demo records", "2026-10-15T10:00:00.000Z", "In Progress", "Resolved")]),
];

const storageKey = "civicgreen.demo.issues.v1";
const feedbackKey = "civicgreen.demo.feedback.v1";
export type FeedbackKind = "confirm" | "still-happening" | "resolution-suggestion" | "incorrect-information";
export const feedbackKinds: readonly FeedbackKind[] = ["confirm", "still-happening", "resolution-suggestion", "incorrect-information"];
export type FeedbackStore = Record<string, FeedbackKind[]>;

const cloneSeeds = (): Issue[] => seedIssues.map((issue) => ({ ...issue, activities: issue.activities.map((item) => ({ ...item })) }));

export function normalizeIssue(value: unknown): Issue | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const raw = value as Partial<Issue>;
  if (typeof raw.id !== "string" || !raw.id || typeof raw.title !== "string") return undefined;
  if (typeof raw.category !== "string" || !categories.includes(raw.category as Category)) return undefined;
  if (typeof raw.status !== "string" || !statuses.includes(raw.status as IssueStatus)) return undefined;
  const activities = (Array.isArray(raw.activities) ? raw.activities : []).filter(
    (item): item is IssueActivity =>
      typeof item === "object" && item !== null && typeof (item as IssueActivity).id === "string" &&
      typeof (item as IssueActivity).description === "string" && typeof (item as IssueActivity).createdAt === "string",
  );
  const createdAt = typeof raw.createdAt === "string" ? raw.createdAt : new Date().toISOString();
  const status = raw.status as IssueStatus;
  const updatedAt = typeof raw.updatedAt === "string" ? raw.updatedAt : activities.at(-1)?.createdAt ?? createdAt;
  const createdAt = typeof raw.createdAt === "string" ? raw.createdAt : new Date().toISOString();
    description: typeof raw.description === "string" ? raw.description : "",
    category: raw.category as Category,
    severity: typeof raw.severity === "string" && severities.includes(raw.severity as Severity) ? raw.severity as Severity : "Low",
    status,
    locality: typeof raw.locality === "string" ? raw.locality : "",
    landmark: typeof raw.landmark === "string" ? raw.landmark : "",
    latitude: typeof raw.latitude === "number" ? raw.latitude : 13.0827,
    longitude: typeof raw.longitude === "number" ? raw.longitude : 80.2707,
    mapX: typeof raw.mapX === "number" ? raw.mapX : 50,
    mapY: typeof raw.mapY === "number" ? raw.mapY : 50,
    imageUrl: typeof raw.imageUrl === "string" ? raw.imageUrl : undefined,
    reporterId: typeof raw.reporterId === "string" ? raw.reporterId : "community",
    departmentSuggestion: typeof raw.departmentSuggestion === "string" ? raw.departmentSuggestion : "",
    confirmationCount: typeof raw.confirmationCount === "number" ? raw.confirmationCount : 0,
    createdAt,
    updatedAt,
    resolvedAt: status === "Resolved" ? (typeof raw.resolvedAt === "string" ? raw.resolvedAt : updatedAt) : undefined,
    activities,
  };
}

export function readIssues(): Issue[] {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (!saved) return cloneSeeds();
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return cloneSeeds();
    const normalized = parsed.map(normalizeIssue).filter((issue): issue is Issue => issue !== undefined);
    return normalized.length ? normalized : cloneSeeds();
  } catch {
    return cloneSeeds();
  }
}

export function writeIssues(issues: Issue[]): boolean {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(issues));
    return true;
  } catch {
    return false;
  }
}

export function resetIssues(): Issue[] {
  try {
    window.localStorage.removeItem(storageKey);
  } catch {
    // Storage unavailable: the in-memory seed copy is still returned below.
  }
  return cloneSeeds();
}

export function readFeedback(): FeedbackStore {
  try {
    const saved = window.localStorage.getItem(feedbackKey);
    if (!saved) return {};
    const parsed: unknown = JSON.parse(saved);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
    const store: FeedbackStore = {};
    for (const [id, kinds] of Object.entries(parsed as Record<string, unknown>)) {
      if (!Array.isArray(kinds)) continue;
      const valid = kinds.filter((kind): kind is FeedbackKind => typeof kind === "string" && feedbackKinds.includes(kind as FeedbackKind));
      if (valid.length) store[id] = valid;
    }
    return store;
  } catch {
    return {};
  }
}

export function writeFeedback(feedback: FeedbackStore): boolean {
  try {
    window.localStorage.setItem(feedbackKey, JSON.stringify(feedback));
    return true;
  } catch {
    return false;
  }
}

export function applyStatusChange(issues: Issue[], id: string, next: IssueStatus, now = new Date().toISOString()): Issue[] {
  return issues.map((issue) => {
    if (issue.id !== id || issue.status === next) return issue;
    const activity: IssueActivity = {
      id: `${id}-${now}`, type: "status", previousStatus: issue.status, newStatus: next,
      description: `Demo status changed to ${next}`, createdAt: now,
    };
    return { ...issue, status: next, updatedAt: now, resolvedAt: next === "Resolved" ? now : undefined, activities: [...issue.activities, activity] };
  });
}

export function departmentForCategory(category: Category): string {
  return category.includes("Water") ? "Water Supply Department"
    : category.includes("Waste") ? "Waste Management Department"
    : category.includes("Drain") ? "Drainage & Sanitation Department"
    : category.includes("Road") || category.includes("Other") ? "Roads & Public Works Department"
    : category.includes("Street") ? "Street Lighting Department"
    : category.includes("Trees") ? "Parks & Horticulture Department"
    : "Public Health & Sanitation Department";
}

export function countByCategory(issues: Issue[], category: Category): number {
  return issues.filter((issue) => issue.category === category).length;
}

export function isDuplicate(issues: Issue[], category: Category, locality: string, title: string, now = Date.now()): Issue | undefined {
  const normalizedLocation = locality.trim().toLocaleLowerCase();
  const normalizedTitle = title.trim().toLocaleLowerCase();
  return issues.find((issue) => {
    if (issue.category !== category || issue.locality.toLocaleLowerCase() !== normalizedLocation) return false;
    if (now - new Date(issue.createdAt).getTime() > 30 * 24 * 60 * 60 * 1000) return false;
    return !normalizedTitle || issue.title.toLocaleLowerCase().includes(normalizedTitle) || normalizedTitle.includes(issue.title.toLocaleLowerCase()) || issue.description.toLocaleLowerCase().includes(normalizedTitle);
  });
}

export function priorityScore(issue: Issue): number {
  const severity = { Low: 1, Medium: 2, High: 3, Critical: 4 }[issue.severity] ?? 0;
  const safetyBoost = /manhole|hazard|fallen|exposed/i.test(issue.title + " " + issue.description) ? 2 : 0;
  const unresolvedBoost = issue.status === "Resolved" ? 0 : Math.min(Math.floor(issue.confirmationCount / 5), 3);
  return severity * 10 + safetyBoost + unresolvedBoost;
}

export function statusSlug(status: IssueStatus): string {
  return status.toLocaleLowerCase().replaceAll(" ", "-");
}

export const demoLocalities = ["Adyar", "Anna Nagar", "Besant Nagar", "Mylapore", "Nungambakkam", "Perambur", "Royapettah", "T. Nagar", "Velachery"];

export const localityCoordinates: Record<string, { mapX: number; mapY: number }> = {
  "Adyar": { mapX: 32, mapY: 40 },
  "Anna Nagar": { mapX: 18, mapY: 26 },
  "Besant Nagar": { mapX: 70, mapY: 26 },
  "Mylapore": { mapX: 46, mapY: 55 },
  "Nungambakkam": { mapX: 46, mapY: 34 },
  "Perambur": { mapX: 23, mapY: 76 },
  "Royapettah": { mapX: 37, mapY: 48 },
  "T. Nagar": { mapX: 57, mapY: 64 },
  "Velachery": { mapX: 76, mapY: 72 },
};

export function coordinatesForLocality(locality: string): { mapX: number; mapY: number } {
  return localityCoordinates[locality.trim()] ?? { mapX: 50, mapY: 50 };
}
