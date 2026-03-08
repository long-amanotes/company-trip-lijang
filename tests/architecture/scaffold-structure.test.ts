import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const projectRoot = path.resolve(__dirname, "../..");

describe("scaffold structure", () => {
  it("includes required Supabase edge functions", () => {
    const functions = [
      "supabase/functions/auth0-callback/index.ts",
      "supabase/functions/analytics-truth-event/index.ts",
      "supabase/functions/location-images/index.ts",
      "supabase/functions/posthog-query/index.ts",
      "supabase/functions/weather-snapshot/index.ts"
    ];

    for (const file of functions) {
      expect(fs.existsSync(path.join(projectRoot, file)), `Missing function file: ${file}`).toBe(true);
    }
  });

  it("includes Serena-style memory docs", () => {
    const memories = [
      ".serena/memories/project_overview.md",
      ".serena/memories/codebase_structure.md",
      ".serena/memories/database_schema.md"
    ];

    for (const file of memories) {
      expect(fs.existsSync(path.join(projectRoot, file)), `Missing memory file: ${file}`).toBe(true);
    }
  });

  it("includes the new home and posts modules", () => {
    const files = [
      "analytics/tracking-plan.md",
      "analytics/event-taxonomy.json",
      "analytics/property-dictionary.md",
      "analytics/qa-checklist.md",
      "docs/analytics/dashboard-definitions.md",
      "docs/analytics/rollout-plan.md",
      "src/modules/home/pages/HomePage.tsx",
      "src/modules/posts/hooks/usePosts.ts",
      "src/modules/weather/hooks/useWeatherSnapshot.ts",
      "src/modules/admin/posts/AdminPostsPage.tsx"
    ];

    for (const file of files) {
      expect(fs.existsSync(path.join(projectRoot, file)), `Missing module file: ${file}`).toBe(true);
    }
  });
});
