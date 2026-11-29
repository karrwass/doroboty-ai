/**
 * Product analytics for the hosted teaching prototype (PostHog).
 *
 * Privacy boundary (see docs/tasks/posthog-analytics.md and /#/polityka-prywatnosci):
 * - Disabled unless both VITE_PUBLIC_POSTHOG_* variables are set at build time, so local
 *   development, tests and participant forks send nothing.
 * - Memory-only persistence: no cookies or localStorage identifiers; a reload starts a new
 *   anonymous visitor. Do Not Track is respected.
 * - No identify(): every visitor who picks the same persona would otherwise merge into one
 *   PostHog person. The persona id and role are attached as event properties instead.
 * - No session recording. Autocapture stays on (product owner decision); it records which
 *   element was clicked, never typed field values.
 * - Event properties are closed enums/numbers. Never pass free text, names or answers.
 */
import posthog from "posthog-js";

export type AnalyticsEvent =
  | "profile_saved"
  | "application_draft_saved"
  | "application_submitted"
  | "application_withdrawn"
  | "application_stage_updated"
  | "job_saved"
  | "job_draft_saved"
  | "job_updated"
  | "company_profile_saved"
  | "publication_approval_requested"
  | "publication_approval_decided"
  | "job_publication_paid";

export type AnalyticsProperties = Record<string, string | number | boolean | undefined>;

export type AnalyticsPersona = { id: string; role: string } | null;

export const analyticsConfig = {
  token: import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN as string | undefined,
  host: import.meta.env.VITE_PUBLIC_POSTHOG_HOST as string | undefined,
};

let enabled = false;

export function initAnalytics(config = analyticsConfig) {
  if (enabled || !config.token || !config.host) return enabled;
  posthog.init(config.token, {
    api_host: config.host,
    persistence: "memory",
    person_profiles: "identified_only",
    respect_dnt: true,
    capture_pageview: "history_change",
    capture_pageleave: true,
    autocapture: true,
    disable_session_recording: true,
    disable_surveys: true,
    disable_product_tours: true,
    disable_web_experiments: true,
  });
  posthog.register({ app: "doroboty-ai-case", data: "synthetic" });
  enabled = true;
  return enabled;
}

export function analyticsEnabled() {
  return enabled;
}

export function track(event: AnalyticsEvent, properties?: AnalyticsProperties) {
  if (enabled) posthog.capture(event, properties);
}

/** Attaches the selected prototype persona (synthetic id and role only) to later events. */
export function setAnalyticsPersona(persona: AnalyticsPersona) {
  if (!enabled) return;
  if (persona) posthog.register({ persona_id: persona.id, persona_role: persona.role });
  else {
    posthog.unregister("persona_id");
    posthog.unregister("persona_role");
  }
}

export { posthog };
