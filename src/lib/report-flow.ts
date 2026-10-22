import { categories, severities, type Category, type Severity } from "./civic-data";

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const acceptedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export interface ReportDraft {
  title: string;
  category: Category | "";
  description: string;
  severity: Severity | "";
  locality: string;
  landmark: string;
}

export type ReportField = keyof ReportDraft;
export type ReportFieldErrors = Partial<Record<ReportField, string>>;

export function describeStepErrors(
  draft: Pick<ReportDraft, "title" | "category" | "description" | "severity">,
): ReportFieldErrors {
  const errors: ReportFieldErrors = {};
  const title = draft.title.trim();
  if (!title) errors.title = "Add a short title for the issue.";
  else if (title.length < 5) errors.title = "Use at least 5 characters so others can recognize the issue.";
  if (!draft.category) errors.category = "Choose the closest category.";
  if (!draft.description.trim()) errors.description = "Describe what you noticed.";
  else if (draft.description.trim().length < 10) errors.description = "Add a little more detail (at least 10 characters).";
  if (!draft.severity) errors.severity = "Choose the severity you can observe.";
  return errors;
}

export function locationStepErrors(draft: Pick<ReportDraft, "locality">): ReportFieldErrors {
  return draft.locality.trim() ? {} : { locality: "Add the locality or area so others can find the report." };
}

export function imageValidationError(file: { type: string; size: number }): string {
  if (!acceptedImageTypes.includes(file.type)) return "Choose a JPG, PNG, WebP, or GIF image.";
  if (file.size > MAX_IMAGE_BYTES) return "Choose an image smaller than 2 MB.";
  return "";
}

export function isCategory(value: string): value is Category {
  return categories.includes(value as Category);
}

export function isSeverity(value: string): value is Severity {
  return severities.includes(value as Severity);
}
