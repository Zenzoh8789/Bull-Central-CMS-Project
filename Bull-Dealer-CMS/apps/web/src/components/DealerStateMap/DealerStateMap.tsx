import { useEffect, useState } from "react";
import type { DealerLocation } from "../../services/siteApi";
import { locationPoint, placeKey, type StateShape } from "./positions";
import "./DealerStateMap.css";

export function DealerStateMap({
  locations,
  selected,
  onSelect,
}: {
  locations: DealerLocation[];
  selected?: number | string;
  onSelect: (id: number | string) => void;
}) {
  const state = locations[0]?.state || "";
  const [shape, setShape] = useState<StateShape | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    setShape(null);
    setLoading(true);
    (async () => {
      const indexResponse = await fetch("/maps/index.json", {
        signal: controller.signal,
      });
      if (!indexResponse.ok) throw new Error("Map index unavailable");
      const index: Record<string, string> = await indexResponse.json();
      const key = Object.keys(index).find(
        (s) => placeKey(s) === placeKey(state),
      );
      if (!key) throw new Error("State map unavailable");
      const response = await fetch(`/maps/${index[key]}.json`, {
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("State map unavailable");
      const data = await response.json();
      if (!controller.signal.aborted) setShape(data);
    })()
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [state]);
  if (loading)
    return (
      <div className="dealer-state-map" role="status">
        Loading location map…
      </div>
    );
  if (!shape)
    return (
      <div className="dealer-state-map">
        <p>
          State map unavailable. Use the dealer location cards for directions.
        </p>
      </div>
    );
  const entries = locations.map((location) => ({
    location,
    position: locationPoint(location, shape),
  }));
  const pins = entries.filter((entry) => entry.position !== null);
  const missing = entries.filter((entry) => entry.position === null);
  return (
    <div className="dealer-state-map">
      <svg
        viewBox="0 0 620 520"
        role="group"
        aria-label={`${state}: ${pins.length} dealer location pins`}
      >
        <g className="dealer-state-outline" aria-hidden="true">
          {shape.paths.map((path, i) => (
            <path d={path} key={i} />
          ))}
        </g>
        <text
          className="dealer-state-title"
          x="310"
          y="250"
          textAnchor="middle"
          aria-hidden="true"
        >
          {state.toUpperCase()}
        </text>
        {pins.map(({ location, position }, i) => {
          const coincident = pins.filter(
            (entry) =>
              Math.hypot(
                entry.position!.point[0] - position!.point[0],
                entry.position!.point[1] - position!.point[1],
              ) < 2,
          );
          const order = coincident.findIndex(
            (entry) => entry.location.id === location.id,
          );
          const angle = (order * 2 * Math.PI) / coincident.length;
          const x =
            position!.point[0] +
            (coincident.length > 1 ? Math.cos(angle) * 23 : 0);
          const y =
            position!.point[1] +
            (coincident.length > 1 ? Math.sin(angle) * 23 : 0);
          const label =
            location.district ||
            (position!.approximate
              ? shape.districts.find(
                  (d) =>
                    d.point[0] === position!.point[0] &&
                    d.point[1] === position!.point[1],
                )?.name
              : undefined) ||
            location.name;
          return (
            <g
              key={location.id}
              className={`dealer-map-pin${selected === location.id ? " is-selected" : ""}`}
              role="button"
              tabIndex={0}
              aria-pressed={selected === location.id}
              aria-label={`${location.name}, ${location.district || location.state}${position!.approximate ? ", approximate district position" : ""}`}
              onClick={() => onSelect(location.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect(location.id);
                }
              }}
            >
              <title>
                {location.name} — {location.district || location.state}
              </title>
              {coincident.length > 1 && (
                <line
                  className="dealer-pin-leader"
                  x1={position!.point[0]}
                  y1={position!.point[1]}
                  x2={x}
                  y2={y}
                />
              )}
              <path
                className="dealer-pin-body"
                transform={`translate(${x}, ${y - 34})`}
                d="M0 34C-4 28-15 15-15 9a15 15 0 0 1 30 0c0 6-11 19-15 25Z"
              />
              <circle className="dealer-pin-center" cx={x} cy={y - 25} r="5" />
              <text
                className="dealer-pin-label"
                x={Math.max(80, Math.min(540, x))}
                y={y + 20 + (coincident.length > 1 && order % 2 ? 16 : 0)}
                textAnchor="middle"
              >
                {coincident.length > 1 ? `${label} · ${i + 1}` : label}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="dealer-map-legend">
        {locations.map((location, i) => (
          <button
            key={location.id}
            title={location.name}
            aria-pressed={selected === location.id}
            onClick={() => onSelect(location.id)}
          >
            <span>{i + 1}</span>
            {location.district || location.name}
          </button>
        ))}
      </div>
      {pins.some((entry) => entry.position!.approximate) && (
        <p className="dealer-map-note">
          District pins are approximate. Use Directions for the branch address.
        </p>
      )}
      {missing.length > 0 && (
        <p className="dealer-map-note">
          Location details needed to place:{" "}
          {missing.map((entry) => entry.location.name).join(", ")}.
        </p>
      )}
    </div>
  );
}
