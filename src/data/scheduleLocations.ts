export interface LocationInfo {
  coords: [number, number];
  searchTerm: string;
}

// Map location strings (from schedule_items.location) to coordinates + image search terms
export const LOCATION_COORDS: Record<string, LocationInfo> = {
  "Tan Son Nhat Airport": { coords: [10.82, 106.65], searchTerm: "Ho Chi Minh City" },
  "Cat Bi Airport": { coords: [20.82, 106.73], searchTerm: "Hai Phong Vietnam" },
  "Cat Bi → Lijiang Sanyi Airport": { coords: [26.68, 100.25], searchTerm: "Lijiang Airport" },
  "Hotel Restaurant": { coords: [26.87, 100.23], searchTerm: "Hotel Restaurant" },
  "Lijiang Ancient Town": { coords: [26.88, 100.24], searchTerm: "Lijiang Old Town" },
  "Black Dragon Pool Park": { coords: [26.89, 100.23], searchTerm: "Black Dragon Pool" },
  "Local Restaurant": { coords: [26.87, 100.23], searchTerm: "Local Restaurant" },
  "Jade Dragon Snow Mountain": { coords: [27.10, 100.17], searchTerm: "Jade Dragon Snow Mountain" },
  "Blue Moon Valley": { coords: [27.08, 100.19], searchTerm: "Blue Moon Valley" },
  "Outdoor Theatre": { coords: [26.87, 100.23], searchTerm: "Outdoor Theatre" },
  "Tiger Leaping Gorge": { coords: [27.19, 100.11], searchTerm: "Tiger Leaping Gorge" },
  "Shuhe Ancient Town": { coords: [26.91, 100.26], searchTerm: "Shuhe Ancient Town" },
  "Panoramic Restaurant": { coords: [26.87, 100.24], searchTerm: "Panoramic Restaurant" },
  "Hotel": { coords: [26.87, 100.23], searchTerm: "Hotel" },
  "Lijiang → Hai Phong → SGN": { coords: [26.68, 100.25], searchTerm: "Lijiang Airport" },
};

export function getLocationCoords(location: string | null): [number, number] | null {
  if (!location) return null;
  const info = LOCATION_COORDS[location];
  if (info) return info.coords;
  // Fuzzy match
  const lower = location.toLowerCase();
  for (const [key, val] of Object.entries(LOCATION_COORDS)) {
    if (lower.includes(key.toLowerCase()) || key.toLowerCase().includes(lower)) {
      return val.coords;
    }
  }
  return null;
}

export function getLocationSearchTerm(location: string | null): string {
  if (!location) return "";
  const info = LOCATION_COORDS[location];
  if (info) return info.searchTerm;
  return location;
}
