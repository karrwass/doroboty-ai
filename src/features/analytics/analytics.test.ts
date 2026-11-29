import { beforeEach, describe, expect, it, vi } from "vitest";

const client = vi.hoisted(() => ({
  init: vi.fn(),
  register: vi.fn(),
  unregister: vi.fn(),
  capture: vi.fn(),
}));
vi.mock("posthog-js", () => ({ default: client }));

async function load() {
  vi.resetModules();
  return import("./analytics");
}

describe("analytics", () => {
  beforeEach(() => vi.clearAllMocks());

  it("stays a no-op without build-time configuration", async () => {
    const a = await load();
    expect(a.initAnalytics({ token: undefined, host: undefined })).toBe(false);
    a.track("application_submitted");
    a.setAnalyticsPersona({ id: "p1", role: "candidate" });
    expect(client.init).not.toHaveBeenCalled();
    expect(client.capture).not.toHaveBeenCalled();
    expect(client.register).not.toHaveBeenCalled();
  });

  it("initializes once with memory persistence, no recording and history pageviews", async () => {
    const a = await load();
    expect(a.initAnalytics({ token: "phc_test", host: "https://eu.i.posthog.com" })).toBe(true);
    a.initAnalytics({ token: "phc_test", host: "https://eu.i.posthog.com" });
    expect(client.init).toHaveBeenCalledTimes(1);
    expect(client.init.mock.calls[0][1]).toMatchObject({
      persistence: "memory",
      respect_dnt: true,
      capture_pageview: "history_change",
      autocapture: true,
      disable_session_recording: true,
    });
  });

  it("attaches only persona id and role, never identifies", async () => {
    const a = await load();
    a.initAnalytics({ token: "phc_test", host: "https://eu.i.posthog.com" });
    a.setAnalyticsPersona({ id: "p1", role: "candidate" });
    expect(client.register).toHaveBeenLastCalledWith({
      persona_id: "p1",
      persona_role: "candidate",
    });
    a.setAnalyticsPersona(null);
    expect(client.unregister).toHaveBeenCalledWith("persona_id");
    a.track("job_saved", { saved: true });
    expect(client.capture).toHaveBeenCalledWith("job_saved", { saved: true });
  });
});
