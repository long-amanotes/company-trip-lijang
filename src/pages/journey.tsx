import { useEffect } from "react";

import { JourneyExperience } from "@/modules/journey/components/JourneyExperience";
import { useJourneyData } from "@/modules/journey/hooks/useJourneyData";
import { trackJourneyEvent } from "@/modules/journey/lib/journeyAnalytics";

export function JourneyPage() {
  const journeyQuery = useJourneyData("published");

  useEffect(() => {
    void trackJourneyEvent("/journey", "journey_opened");
  }, []);

  return (
    <JourneyExperience
      payload={journeyQuery.data}
      isLoading={journeyQuery.isLoading}
      onFilterChange={(filter) => {
        void trackJourneyEvent("/journey", "journey_filter_changed", { filter });
      }}
      onScopeChange={(scope) => {
        void trackJourneyEvent("/journey", "journey_scope_changed", { scope });
      }}
      onSelectedItemChange={(itemId) => {
        if (!itemId) {
          return;
        }

        void trackJourneyEvent("/journey", "journey_item_selected", { itemId });
      }}
    />
  );
}
