import { ArrowRight } from "lucide-react";
import { useSiteQuery } from "../../services/siteApi";
import { useContent } from "../../services/useContent";
import "./DealerAbout.css";
export function DealerAbout() {
  const { about: a } = useContent();
  const { data: site } = useSiteQuery();
  if (!a.enabled) return null;
  return (
    <section id="innovation" className="dealer-about">
      <div className="content-width dealer-about-grid">
        <div className="dealer-about-copy">
          <div className="dealer-about-text"><h2>{a.heading}</h2>
          <p>{a.text}</p></div>
          <div className="dealer-explore-wrap"><a
            className="dealer-explore"
            href={
              a.design?.homeButtonUrl ||
              `https://www.google.com/search?q=${encodeURIComponent(site?.dealer.name || a.heading)}`
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            {a.design?.homeButtonLabel || "Explore"}
            <ArrowRight size={18} aria-hidden="true" />
          </a></div>
        </div>
        {a.image && (
          <img
            className="dealer-photo"
            src={a.image || undefined}
            alt={a.alt}
            loading="lazy"
          />
        )}
      </div>
    </section>
  );
}
