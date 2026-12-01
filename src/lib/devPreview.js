import { SAMPLE_PLAN } from "@/data/samplePlan";

/**
 * Returns the current dev preview mode.
 * - "first-time" → first-time user simulation
 * - "established" → established user simulation
 * - null → normal mode (real database)
 */
export function getDevPreviewMode() {
  return localStorage.getItem("inclusor-dev-preview");
}

/**
 * Returns the plan to use based on dev preview mode.
 * - "first-time" → null (no plan, show empty states)
 * - "established" → SAMPLE_PLAN (filled content)
 * - normal mode → undefined (caller should fetch from database)
 */
export function getDevPreviewPlan() {
  const mode = localStorage.getItem("inclusor-dev-preview");
  if (mode === "first-time") return null;
  if (mode === "established") return SAMPLE_PLAN;
  return undefined;
}

/**
 * Returns true if the app is in dev preview "first-time" mode.
 */
export function isDevPreviewFirstTime() {
  return localStorage.getItem("inclusor-dev-preview") === "first-time";
}