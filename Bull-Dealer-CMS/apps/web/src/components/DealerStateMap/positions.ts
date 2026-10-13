export type StateShape = { state: string; paths: string[]; districts: { name: string; point: number[] }[]; bounds: number[]; cosine: number; factor: number; offset: number[] };
export type MapLocation = { id: number | string; name: string; district: string; state: string; address: string; latitude?: number; longitude?: number };
export function placeKey(value: string) {
  const key = value.toLowerCase().replace(/[^a-z0-9]/g, "");
  return ({ orissa: "odisha", uttaranchal: "uttarakhand", nctofdelhi: "delhi", nationalcapitalterritoryofdelhi: "delhi", pondicherry: "puducherry" } as Record<string, string>)[key] || key;
}
export function locationPoint(location: MapLocation, shape: StateShape): { point: number[]; approximate: boolean } | null {
  if (location.latitude && location.longitude) {
    const [west, south, east, north] = shape.bounds;
    if (location.longitude >= west && location.longitude <= east && location.latitude >= south && location.latitude <= north)
      return { point: [shape.offset[0] + (location.longitude - west) * shape.cosine * shape.factor, shape.offset[1] + (north - location.latitude) * shape.factor], approximate: false };
  }
  const district = shape.districts.find(d => placeKey(d.name) === placeKey(location.district));
  if (district) return { point: district.point, approximate: true };
  // Legacy dealer records can have their district in the address instead of the district field.
  if (!location.district.trim()) {
    const address = location.address.toLowerCase();
    const inferred = [...shape.districts].sort((a, b) => b.name.length - a.name.length).find(d => address.split(/[,\n]/).some(part => part.trim() === d.name.toLowerCase() || part.trim().startsWith(d.name.toLowerCase() + " ")));
    if (inferred) return { point: inferred.point, approximate: true };
  }
  return null;
}
