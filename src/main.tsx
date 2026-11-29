import { PostHogErrorBoundary, PostHogProvider } from "@posthog/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { initAnalytics, posthog } from "./features/analytics/analytics";
import { App } from "./features/prototype/app";
import "./app/globals.css";

const app = <App />;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {initAnalytics() ? (
      <PostHogProvider client={posthog}>
        <PostHogErrorBoundary>{app}</PostHogErrorBoundary>
      </PostHogProvider>
    ) : (
      app
    )}
  </StrictMode>,
);
