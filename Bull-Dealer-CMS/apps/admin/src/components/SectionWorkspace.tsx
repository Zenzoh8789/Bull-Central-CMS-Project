import { useCallback, useRef, useState } from "react";
import { SectionEditor } from "./SectionEditor";
import type { ContentLayer, EditorState } from "./contentSections";
export function SectionWorkspace({
  section,
  ...props
}: {
  section: string;
  readOnly?: boolean;
  layer: ContentLayer;
  owner: number;
  onStateChange: (state: EditorState) => void;
}) {
  const options =
    section === "about"
      ? [
          { key: "intro", label: "Home introduction", section: "about" },
          { key: "design", label: "About page design & labels", section: "about" },
          { key: "journey", label: "Journey & experience", section: "about" },
          { key: "services", label: "Services", section: "about" },
          { key: "network", label: "Reach Us", section: "about" },
          { key: "reviews", label: "Ratings & reviews", section: "about" },
        ]
      : section === "products"
      ? [
          { key: "backhoe", label: "Backhoe catalogue", section: "products" },
          { key: "skid", label: "Skid steer catalogue", section: "products" },
        ]
      : section === "footer"
        ? [
            { key: "contact", label: "Contact us", section: "dealerContact" },
            { key: "social", label: "Follow us", section: "social" },
          ]
        : section === "contact" && props.layer !== "COMMON"
          ? [
              { key: "social", label: "Follow us", section: "social" },
              { key: "contact", label: "Contact details", section: "dealerContact" },
            ]
          : [];
  const [selected, setSelected] = useState(options[0]?.key || "");
  const [state, setState] = useState<EditorState>({
    dirty: false,
    busy: false,
  });
  const { onStateChange } = props;
  const update = useCallback(
    (next: EditorState) => {
      setState(next);
      onStateChange(next);
    },
    [onStateChange],
  );
  const active = options.find((option) => option.key === selected);
  return (
    <>
      {options.length > 0 && (
        <div className="editor-mode-tabs" aria-label={`${section} settings`}>
          {section === "products" ? (
            <label className="product-content-select">
              Product content
              <select
                aria-label="Product content"
                value={selected}
                disabled={state.busy}
                onChange={(e) => {
                  if (!state.dirty || window.confirm("Discard unsaved edits?"))
                    setSelected(e.target.value);
                }}
              >
                {options.map((option) => (
                  <option key={option.key} value={option.key}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            options.map((option) => (
              <button
                type="button"
                key={option.key}
                aria-pressed={option.key === selected}
                disabled={state.busy}
                className={option.key === selected ? "selected" : ""}
                onClick={() => {
                  if (
                    option.key !== selected &&
                    (!state.dirty || window.confirm("Discard unsaved edits?"))
                  )
                    setSelected(option.key);
                }}
              >
                {option.label}
              </button>
            ))
          )}
        </div>
      )}
      {section === "about" && selected === "network" && props.layer !== "COMMON" ? <ReachUsEditor {...props} onStateChange={update} /> : <SectionEditor
        {...props}
        key={`${section}:${selected}`}
        section={active?.section || section}
        variant={selected}
        onStateChange={update}
      />}
    </>
  );
}


function ReachUsEditor(props: { readOnly?: boolean; layer: ContentLayer; owner: number; onStateChange: (state: EditorState) => void }) {
  const states = useRef<Record<string, EditorState>>({});
  const report = useCallback((key: string, next: EditorState) => {
    states.current[key] = next;
    props.onStateChange({ dirty: Object.values(states.current).some(s => s.dirty), busy: Object.values(states.current).some(s => s.busy) });
  }, [props.onStateChange]);
  const networkState = useCallback((next: EditorState) => report("network", next), [report]);
  const locationState = useCallback((next: EditorState) => report("locations", next), [report]);
  return <>
    <SectionEditor {...props} section="about" variant="network" onStateChange={networkState} />
    <SectionEditor {...props} section="locations" variant="locations" onStateChange={locationState} />
  </>;
}
