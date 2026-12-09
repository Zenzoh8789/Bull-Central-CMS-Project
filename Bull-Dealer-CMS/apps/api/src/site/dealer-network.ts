import { resolveContent } from "../cms/content";

/** Public dealer contacts only; never return drafts, domains or admin metadata. */
export function dealerNetwork(current: any, dealers: any[], live: any[]) {
  const state = String(current.state || current.location || "").trim().toLowerCase();
  return dealers.filter(d => d.active && (d.id === current.id || (state && String(d.state || d.location || "").trim().toLowerCase() === state)))
    .sort((a, b) => Number(b.id === current.id) - Number(a.id === current.id) || String(a.district || a.name).localeCompare(String(b.district || b.name)))
    .flatMap(d => {
      const rows = live.filter(row => row.dealer_id === d.id && ["DEALER", "OVERRIDE"].includes(row.layer));
      const resolved = resolveContent(rows);
      const contact = resolved.sources.dealerContact && resolved.content.dealerContact.enabled ? resolved.content.dealerContact : null;
      const hasLocations = Boolean(resolved.sources.locations);
      const branches = hasLocations ? (resolved.content.locations.enabled ? resolved.content.locations.items.map((item: any, index: number) => ({ ...item, index })).filter((item: any) => item.enabled) : []) : [null];
      const hidden = resolved.sources.dealerContact && !resolved.content.dealerContact.enabled;
      return branches.map((location: any) => ({ id: location ? `${d.id}:branch:${location.index}` : d.id, dealerId: d.id, name: location ? location.name || "" : d.name, branchName: location?.title || "", state: location ? location.state || "" : d.state || d.location || "", district: location ? location.district || "" : d.district || "",
        address: hidden ? "" : location ? location.address || "" : contact?.address || d.address || "",
        phone: hidden ? "" : location ? String(location.phone || "").trim() : contact?.phone || "", phone2: hidden ? "" : location ? String(location.phone2 || "").trim() : contact?.phone2 || "", email: hidden ? "" : location ? String(location.email || "").trim() : contact?.email || "",
        latitude: hidden ? 0 : location?.latitude || 0, longitude: hidden ? 0 : location?.longitude || 0,
        directionsUrl: hidden ? "" : location ? (location.mapUrl || "") : contact?.directionsUrl || "" }));
    });
}
