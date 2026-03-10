import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const taxonomyPath = path.resolve(__dirname, "../../analytics/event-taxonomy.json");
const taxonomy = JSON.parse(fs.readFileSync(taxonomyPath, "utf8")) as {
  events: Array<{
    dashboard_usage?: string[];
    module_owner?: string;
    name: string;
    owner?: string;
    privacy_notes?: string;
    required_properties?: string[];
    rollout_status?: string;
    source?: string;
    trigger?: string;
  }>;
  properties: string[];
  schema_version: number;
};

describe("analytics taxonomy", () => {
  it("contains a versioned machine-readable registry", () => {
    expect(taxonomy.schema_version).toBe(1);
    expect(taxonomy.properties).toContain("anonymous_id");
    expect(taxonomy.properties).toContain("page_path");
    expect(taxonomy.properties).toContain("content_id");
    expect(taxonomy.properties).toContain("scroll_bucket");
    expect(taxonomy.properties).toContain("session_id");
  });

  it("defines required metadata for key live events", () => {
    const keyEvents = [
      "page_view",
      "flights_viewed",
      "schedule_viewed",
      "question_created",
      "analytics_dashboard_viewed",
      "scroll_depth_reached",
      "page_section_viewed",
    ];

    for (const eventName of keyEvents) {
      const entry = taxonomy.events.find((event) => event.name === eventName);
      expect(entry, `Missing taxonomy entry for ${eventName}`).toBeDefined();
      expect(entry?.owner).toBeTruthy();
      expect(entry?.module_owner).toBeTruthy();
      expect(entry?.source).toBeTruthy();
      expect(entry?.rollout_status).toBeTruthy();
      expect(entry?.trigger).toBeTruthy();
      expect(entry?.privacy_notes).toBeTruthy();
      expect(Array.isArray(entry?.dashboard_usage)).toBe(true);
      expect(Array.isArray(entry?.required_properties)).toBe(true);
    }
  });
});
