import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const appPath = path.resolve(__dirname, "../../src/App.tsx");
const source = fs.readFileSync(appPath, "utf8");

describe("route registry", () => {
  it("contains required public and authenticated routes", () => {
    const requiredRoutes = [
      'path="/"',
      'path="/auth/callback"',
      'path="/dashboard"',
      'path="/hub"',
      'path="/journey"',
      'path="/weather"',
      'path="/flights"',
      'path="/schedule"',
      'path="/info"',
      'path="/qna"',
      'path="/qna/:questionId"',
      'path="/admin"'
    ];

    for (const route of requiredRoutes) {
      expect(source.includes(route), `Missing route declaration: ${route}`).toBe(true);
    }
  });

  it("registers all admin subpages", () => {
    const requiredAdminRoutes = [
      'path="operations/tracker"',
      'path="operations/allocations"',
      'path="logistics/flights"',
      'path="logistics/schedule"',
      'path="logistics/locations"',
      'path="logistics/contacts"',
      'path="logistics/journey"',
      'path="content/library"',
      'path="content/announcements"',
      'path="community/questions"',
      'path="community/polls"',
      'path="posts"',
      'path="analytics/overview"',
      'path="analytics/feature-interest"',
      'path="analytics/paths"',
      'path="analytics/funnels"',
      'path="analytics/content-interest"',
      'path="analytics/qna-behavior"',
      'path="analytics/sessions"',
      'path="analytics/sessions-v2"',
      'path="analytics/tracking-health"',
    ];

    for (const route of requiredAdminRoutes) {
      expect(source.includes(route), `Missing admin route declaration: ${route}`).toBe(true);
    }
  });
});
