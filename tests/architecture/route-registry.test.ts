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
      'path="/flights"',
      'path="/schedule"',
      'path="/info"',
      'path="/qna"',
      'path="/admin"'
    ];

    for (const route of requiredRoutes) {
      expect(source.includes(route), `Missing route declaration: ${route}`).toBe(true);
    }
  });

  it("registers all admin subpages", () => {
    const requiredAdminRoutes = [
      'path="posts"',
      'path="tracker"',
      'path="allocations"',
      'path="flights"',
      'path="schedule"',
      'path="content"',
      'path="qna"'
    ];

    for (const route of requiredAdminRoutes) {
      expect(source.includes(route), `Missing admin route declaration: ${route}`).toBe(true);
    }
  });
});
