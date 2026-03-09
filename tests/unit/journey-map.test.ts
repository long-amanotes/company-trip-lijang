import { describe, expect, it } from "vitest";

import {
  buildAreaOverlays,
  buildPlaceMarkers,
  getCurvedPath,
  getTravelPoints,
  resolveMapPresentation,
  resolveMarkerState,
} from "@/modules/journey/lib/journeyMap";
import type { JourneyItemViewModel, JourneyLocation } from "@/modules/journey/types/journey.types";

function createLocation(id: string, latitude: number, longitude: number, airportCode?: string): JourneyLocation {
  return {
    address: null,
    airport_code: airportCode ?? null,
    city: null,
    country: null,
    cover_image_url: null,
    created_at: "2026-03-01T00:00:00.000Z",
    id,
    latitude,
    longitude,
    name: id,
    short_label: airportCode ?? id,
    type: "airport",
    updated_at: "2026-03-01T00:00:00.000Z",
  };
}

function createItem(overrides: Partial<JourneyItemViewModel> = {}): JourneyItemViewModel {
  return {
    id: "item-1",
    versionId: "version-1",
    tripDay: 1,
    sortOrder: 0,
    type: "flight",
    transportMode: "plane",
    title: "Flight VN123",
    subtitle: "SGN → LJG",
    startsAt: "2026-03-10T08:00:00.000Z",
    endsAt: "2026-03-10T12:00:00.000Z",
    primaryLocation: null,
    fromLocation: null,
    toLocation: null,
    contact: null,
    flight: null,
    scheduleSource: null,
    isVisible: true,
    isHighlight: false,
    notes: null,
    adminNotes: null,
    metadata: {},
    imageUrls: [],
    imageLocationLabel: null,
    sourceKind: "manual",
    viewerAssigned: false,
    status: "upcoming",
    ...overrides,
  };
}

describe("journey map helpers", () => {
  it("creates a stable curved path between two points", () => {
    const from: [number, number] = [10.8, 106.6];
    const to: [number, number] = [26.68, 100.24];
    const curved = getCurvedPath(from, to, 0.18);
    const midpoint = curved[Math.floor(curved.length / 2)];
    const linearMidpoint: [number, number] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];

    expect(curved[0]).toEqual(from);
    expect(curved[curved.length - 1]).toEqual(to);
    expect(curved.length).toBeGreaterThan(20);
    expect(midpoint).not.toEqual(linearMidpoint);
  });

  it("classifies flight, transfer, activity, stay and note correctly", () => {
    const airportA = createLocation("SGN", 10.8, 106.6, "SGN");
    const airportB = createLocation("LJG", 26.68, 100.24, "LJG");
    const hotel = createLocation("hotel", 26.87, 100.22);

    const flight = resolveMapPresentation(createItem({ fromLocation: airportA, toLocation: airportB, type: "flight" }));
    const transfer = resolveMapPresentation(createItem({ fromLocation: airportA, toLocation: airportB, type: "transfer", transportMode: "bus" }));
    const activity = resolveMapPresentation(createItem({ type: "activity", transportMode: null, primaryLocation: hotel }));
    const stay = resolveMapPresentation(createItem({ type: "stay", transportMode: null, primaryLocation: hotel }));
    const note = resolveMapPresentation(createItem({ type: "note", transportMode: null, primaryLocation: hotel }));
    const locationCentricNote = resolveMapPresentation(
      createItem({ type: "note", transportMode: null, primaryLocation: hotel, metadata: { location_centric: true } }),
    );

    expect(flight.routeKind).toBe("flight");
    expect(transfer.routeKind).toBe("transfer");
    expect(activity.areaTone).toBe("activity");
    expect(stay.areaTone).toBe("stay");
    expect(note.areaTone).toBeNull();
    expect(locationCentricNote.areaTone).toBe("note");
  });

  it("builds travel points only when both endpoints exist", () => {
    const airportA = createLocation("SGN", 10.8, 106.6, "SGN");
    const airportB = createLocation("LJG", 26.68, 100.24, "LJG");
    const complete = createItem({ fromLocation: airportA, toLocation: airportB, type: "flight" });
    const incomplete = createItem({ fromLocation: airportA, toLocation: null, type: "flight" });

    expect(getTravelPoints(complete)).toEqual([
      [10.8, 106.6],
      [26.68, 100.24],
    ]);
    expect(getTravelPoints(incomplete)).toEqual([]);
  });

  it("dedupes markers for shared locations and prefers the selected travel item", () => {
    const airport = createLocation("LJG", 26.68, 100.24, "LJG");
    const origin = createLocation("SGN", 10.8, 106.6, "SGN");
    const hotel = createLocation("hotel", 26.87, 100.22);
    const flight = createItem({ id: "flight", type: "flight", fromLocation: origin, toLocation: airport });
    const stay = createItem({ id: "stay", type: "stay", transportMode: null, primaryLocation: hotel, toLocation: airport });

    const markers = buildPlaceMarkers([flight, stay], flight);

    expect(markers).toHaveLength(3);
    const arrivalMarker = markers.find((marker) => marker.location.id === "LJG");
    expect(arrivalMarker?.preferredItem.id).toBe("flight");
    expect(resolveMarkerState(arrivalMarker!, flight)).toBe("route-endpoint");
  });

  it("creates area overlays for stay and activity but not flights", () => {
    const hotel = createLocation("hotel", 26.87, 100.22);
    const venue = createLocation("venue", 26.89, 100.28);
    const airportA = createLocation("SGN", 10.8, 106.6, "SGN");
    const airportB = createLocation("LJG", 26.68, 100.24, "LJG");

    const items = [
      createItem({ id: "stay", type: "stay", transportMode: null, primaryLocation: hotel }),
      createItem({ id: "activity", type: "activity", transportMode: null, primaryLocation: venue }),
      createItem({ id: "flight", type: "flight", fromLocation: airportA, toLocation: airportB }),
    ];

    const overlays = buildAreaOverlays(items);

    expect(overlays.map((overlay) => overlay.item.id)).toEqual(["stay", "activity"]);
    expect(overlays.map((overlay) => overlay.tone)).toEqual(["stay", "activity"]);
  });
});
