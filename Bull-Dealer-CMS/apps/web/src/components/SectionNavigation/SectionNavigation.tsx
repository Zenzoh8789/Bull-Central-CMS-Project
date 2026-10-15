import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useContent } from "../../services/useContent";
import "./SectionNavigation.css";

const homeGroups = [
  { id: "banner", label: "Banner and statistics" },
  { id: "innovation", label: "About" },
  { id: "construct", label: "Backhoe Loaders, Skid Steers and Bucket Options" },
  { id: "customer", label: "Successful Customers Testimonial" },
  { id: "news", label: "News and Updates" },
  { id: "contact", label: "Footer" },
];

export function SectionNavigation() {
  const { pageLayout } = useContent();
  const { pathname } = useLocation();
  const [positions, setPositions] = useState<{ top: number; label: string }[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;
    let stops: { top: number; label: string }[] = [];
    const updateActive = () => {
      const y = window.scrollY;
      let closest = 0;
      stops.forEach((stop, index) => {
        if (pathname === "/") {
          if (stop.top <= y + 2) closest = index;
        } else if (Math.abs(stop.top - y) < Math.abs(stops[closest].top - y)) closest = index;
      });
      setActive(closest);
    };
    const measure = () => {
      const height = window.innerHeight;
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-height")) || 74;
      const step = Math.max(1, height - header);
      const end = Math.max(0, document.documentElement.scrollHeight - height);
      const count = Math.min(500, Math.ceil(end / step));
      stops = pathname === "/"
        ? homeGroups.flatMap(group => {
            const section = document.getElementById(group.id);
            if (!section) return [];
            const top = group.id === "banner" ? 0 : Math.max(0, Math.min(section.getBoundingClientRect().top + window.scrollY - header, end));
            return [{ top, label: group.label }];
          })
        : Array.from({ length: count + 1 }, (_, index) => ({ top: Math.min(index * step, end), label: "Page " + (index + 1) }));
      setPositions(previous => previous.length === stops.length && previous.every((value,index) => value.top === stops[index].top && value.label === stops[index].label) ? previous : stops);
      updateActive();
    };
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; measure(); });
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    observer.observe(document.documentElement);
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", updateActive, { passive: true });
    measure();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", updateActive);
    };
  }, [pathname]);

  if (!pageLayout.enabled || positions.length < 2) return null;
  return (
    <nav className="section-dots" aria-label="Page scroll navigation">
      {positions.map(({ top, label }, index) => (
        <button type="button" key={index} className={"dot " + (active === index ? "active" : "")}
          aria-label={"Scroll to " + (index + 1) + ": " + label} aria-current={active === index ? "location" : undefined}
          title={label}
          onClick={() => window.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>
          {index + 1}
        </button>
      ))}
    </nav>
  );
}
