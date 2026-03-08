import { useEffect } from "react";

import {
  trackFlightDetailOpened,
  trackFlightsViewed,
  trackHotlineClickedFromSchedule,
  trackLocationImageOpened,
  trackRouteMapInteracted,
  trackScheduleActivityDetailOpened,
  trackScheduleActivityOpened,
  trackScheduleViewed,
  trackSeatMapOpened,
} from "@/analytics/analytics-service";
import { JourneyExperience } from "@/modules/journey/components/JourneyExperience";
import { useJourneyData } from "@/modules/journey/hooks/useJourneyData";
import type { JourneyFilter, JourneyItemViewModel, JourneyScope } from "@/modules/journey/types/journey.types";

function trackJourneyFilterInteraction(filter: JourneyFilter) {
  if (filter === "flight") {
    void trackFlightsViewed({
      feature_name: "journey_filter",
      interaction_type: "filter_change",
    });
    return;
  }

  void trackScheduleViewed({
    feature_name: "journey_filter",
    interaction_type: "filter_change",
  });
}

function trackJourneyScopeInteraction(scope: JourneyScope) {
  void trackScheduleViewed({
    feature_name: "journey_scope",
    interaction_type: scope,
  });
}

function trackJourneySelection(item: JourneyItemViewModel | null) {
  if (!item) {
    return;
  }

  if (item.type === "flight" && item.flight?.id) {
    void trackFlightsViewed({
      feature_name: "journey_item",
      flight_id: item.flight.id,
      interaction_type: "item_select",
      route_id: item.id,
    });
    void trackFlightDetailOpened(item.flight.id);
    return;
  }

  if (item.type === "note") {
    return;
  }

  void trackScheduleViewed({
    activity_id: item.id,
    feature_name: "journey_item",
    interaction_type: "item_select",
  });
  void trackScheduleActivityOpened(item.id);
  void trackScheduleActivityDetailOpened(item.id);
}

export function JourneyPage() {
  const journeyQuery = useJourneyData("published");

  useEffect(() => {
    void trackScheduleViewed({
      feature_name: "journey_landing",
      interaction_type: "route_open",
    });
  }, []);

  return (
    <JourneyExperience
      payload={journeyQuery.data}
      isLoading={journeyQuery.isLoading}
      onFilterChange={(filter) => {
        trackJourneyFilterInteraction(filter);
      }}
      onScopeChange={(scope) => {
        trackJourneyScopeInteraction(scope);
      }}
      onSelectedItemResolved={(item) => {
        trackJourneySelection(item);
      }}
      onMapInteraction={(item) => {
        void trackRouteMapInteracted({
          feature_name: item.type === "flight" ? "flights_map" : "schedule_map",
          interaction_type: "map_select",
          route_id: item.flight?.id ?? item.id,
        });
      }}
      onImageOpen={(item) => {
        if (item.type === "note") {
          return;
        }

        void trackLocationImageOpened(item.type === "flight" ? null : item.id);
      }}
      onSeatMapOpen={(item) => {
        if (!item.flight?.id) {
          return;
        }

        void trackSeatMapOpened(item.flight.id);
      }}
      onHotlineClick={(item) => {
        void trackHotlineClickedFromSchedule({
          click_target: item.contact?.name ?? item.title,
          cta_name: "journey_hotline_call",
        });
      }}
    />
  );
}
