import defaultContent from "@bull/content";
import { DealerStateMap } from "../../components/DealerStateMap/DealerStateMap";
import { useEffect, useRef, useState } from "react";
import {
  MapPin,
  Phone,
  Mail,
  ArrowUpRight,
  Wrench,
  Settings,
  Landmark,
  Tractor,
  Coins,
  Construction,
  CalendarDays,
  ArrowRight,
  ChevronDown,
  Quote,
} from "lucide-react";
import { useContent } from "../../services/useContent";
import { useDealerNetworkQuery, useSiteQuery } from "../../services/siteApi";
import "./AboutPage.css";
import "./AboutReviews.css";

function ReviewText({ text, name, onRead }: { text: string; name: string; onRead: () => void }) {
  const textRef = useRef<HTMLSpanElement>(null);
  const [truncated, setTruncated] = useState(false);
  useEffect(() => {
    const element = textRef.current;
    if (!element) return;
    const measure = () => setTruncated(element.scrollHeight > element.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    let active = true;
    document.fonts.ready.then(() => { if (active) measure(); });
    return () => { active = false; observer.disconnect(); };
  }, [text]);
  return <div className="about-review-read"><span ref={textRef} className="about-customer-review-text">{text}</span>{truncated && <button type="button" className="about-review-read-label" aria-label={`Read full review by ${name}`} onClick={onRead}>Read full review</button>}</div>;
}

function Stars({ rating }: { rating: number }) {
  return (
    <span
      className="about-stars"
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      <span aria-hidden="true">★★★★★</span>
      <span
        aria-hidden="true"
        style={{ width: `${Math.max(0, Math.min(5, rating)) * 20}%` }}
      >
        ★★★★★
      </span>
    </span>
  );
}
const external = { target: "_blank", rel: "noopener noreferrer" };
export function AboutPage() {
  const content = useContent();
  const a = content.about;
  const bull = defaultContent.aboutBullIndia;
  const design = a?.design || {};
  const { data: site } = useSiteQuery();
  const network = useDealerNetworkQuery(undefined, {
    skip: !a?.enabled || !a?.network?.enabled,
  });
  const [selected, setSelected] = useState<number | string | null>(null);
  const [openReview, setOpenReview] = useState<any>(null);
  const reviewDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (openReview && !reviewDialog.current?.open) reviewDialog.current?.showModal();
  }, [openReview]);
  if (!a?.enabled) return null;
  const journey = a.journey;
  const services = a.services;
  const reviews = a.reviews;
  const writeReviewUrl = reviews?.reviewUrl || "";
  const locations = network.data || [];
  const current = locations.find((d) => d.id === selected) || locations[0];
  const serviceIcons = [Construction, Coins, Wrench, Landmark];
  return (
    <div className="about-page">
      <section className="about-hero about-editorial-hero">
        <div className="about-width about-hero-inner">
          <div className="about-hero-copy">
            <span className="about-eyebrow">
              {design.heroLabel === "ABOUT OUR DEALERSHIP"
                ? `ABOUT ${site?.dealer.name || "OUR DEALERSHIP"}`
                : design.heroLabel}
            </span>
            <h1>
              {(() => {
                const title = design.heroHeading || a.heading;
                const word = design.highlightText;
                const index = word ? title.indexOf(word) : -1;
                return index < 0 ? (
                  title
                ) : (
                  <>
                    {title.slice(0, index)}
                    
                    <mark>{word}</mark>
                    {title.slice(index + word.length)}
                  </>
                );
              })()}
            </h1>
          </div>
          <p>
            {design.heroDescription ||
              `Your BULL Machines channel partner${current?.state ? ` in ${current.state}` : ""}.`}
          </p>
        </div>
        <img
          className="about-editorial-image"
          src="/Asset/Images/default/about-bull-banner.png"
          alt="BULL backhoe loader at a construction site"
        />
        <button type="button" className="about-scroll-down" onClick={() => { const target = document.getElementById("about-story"); if (!target) return; const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches; const headerHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-height")) || 0; const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 16; target.focus({ preventScroll: true }); window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" }); }}>Scroll Down <ChevronDown size={18} aria-hidden="true" /></button>
      </section>
      <section id="about-story" className="about-width about-story" tabIndex={-1}>
        <div>
          <span className="about-eyebrow">OUR STORY</span>
          <h2>{design.storyHeading}</h2>
          <p>{design.storyText || a.text}</p>
        </div>
        {(design.storyImage || a.image) && (
          <img
            src={design.storyImage || a.image}
            alt={design.storyAlt || a.alt || a.heading}
            loading="lazy"
          />
        )}
      </section>
      {journey?.enabled && journey.stats.length > 0 && (
          <section className="about-section about-width about-journey-section">
            <span className="about-eyebrow">{design.journeyLabel || "OUR JOURNEY"}</span>
            <h2>{journey.heading}</h2>
            {journey.stats.length > 0 && (
              <div className="about-metrics">
                {journey.stats.map((s: any, i: number) => (
                  <div key={i}>
                    <span className="about-metric-icon">
                      {i === 0 ? <CalendarDays /> : i === 1 ? <Tractor /> : <Construction />}
                    </span>
                    <div>
                      <span className="about-metric-label">{s.label}</span>
                      <strong>{s.value}</strong>
                      {s.caption && <span className="about-metric-caption">{s.caption}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      {services?.enabled && services.items.length > 0 && (
        <section className="about-service-section">
          <div className="about-width about-section">
            <h2>{services.heading}</h2>
            <div className="about-services">
              {services.items.map((item: any, i: number) => {
                const Icon = serviceIcons[i % serviceIcons.length];
                return (
                  <div key={i}>
                    <span className="about-icon">
                      <Icon />
                    </span>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <ArrowRight
                      className="about-service-arrow"
                      aria-hidden="true"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
      {bull?.enabled && (
        <section className="about-bull">
          <div className="about-width about-bull-inner">
            {bull.image && (
              <img
                src={bull.image || undefined}
                alt={bull.alt || "BULL construction equipment"}
                loading="lazy"
              />
            )}
            <div>
              <span className="about-eyebrow">{design.equipmentLabel}</span>
              <h2>{bull.heading}</h2>
              <p>{bull.text}</p>
              {bull.buttonUrl && (
                <a className="about-button" href={bull.buttonUrl} {...external}>
                  {bull.buttonLabel || "Explore BULL"}
                  <ArrowUpRight size={18} />
                </a>
              )}
            </div>
          </div>
        </section>
      )}
      {a.network?.enabled && (
        <section className="about-width about-section about-network">
          <div className="about-network-heading">
            <div>
              <span className="about-eyebrow">
                {design.locationsLabel || a.network.heading}
              </span>
              <h2>{design.locationsHeading || "Our dealer locations"}</h2>
              <p>{a.network.description || design.locationsDescription}</p>
            </div>
            {current?.state && (
              <span className="about-state">
                <MapPin size={18} />
                {current.state}
              </span>
            )}
          </div>
          {network.isLoading && <p role="status">Loading dealer locations…</p>}
          {network.isError && (
            <p role="alert">
              Dealer locations are unavailable.{" "}
              <button
                className="about-button"
                onClick={() => network.refetch()}
              >
                Try again
              </button>
            </p>
          )}
          {locations.length > 0 && (
            <div className="about-network-grid">
              <div
                className="about-locations"
                aria-live="polite"
                aria-atomic="true"
              >
                {locations.map((d) => (
                  <article
                    key={d.id}
                    aria-hidden={d.id !== current?.id}
                    inert={d.id !== current?.id}
                    className={`about-location${(d.dealerId === site?.dealer.id ? " is-current" : "") + (d.id === current?.id ? " is-selected" : " is-inactive")}`}
                  >
                    {d.dealerId === site?.dealer.id && (
                      <span className="about-current">
                        {design.selectedLabel}
                      </span>
                    )}
                    <h3>
                      <MapPin size={22} />
                      {d.name}
                    </h3>
                    {d.branchName && (
                      <p className="about-branch-name">{d.branchName}</p>
                    )}
                    <p className="about-place">
                      {[d.district, d.state].filter(Boolean).join(", ")}
                    </p>
                    {d.address && <p>{d.address}</p>}
                    {d.phone && (
                      <a href={`tel:${d.phone.replace(/[^+\d]/g, "")}`}>
                        <Phone size={15} />
                        {d.phone}
                      </a>
                    )}
                    {d.phone2 && <a href={`tel:${d.phone2.replace(/[^+\d]/g, "")}`}><Phone size={15} />{d.phone2}</a>}
                    {d.email && (
                      <a href={`mailto:${d.email}`}>
                        <Mail size={15} />
                        {d.email}
                      </a>
                    )}
                    <div className="about-location-actions">
                      {d.directionsUrl && (
                        <a
                          href={d.directionsUrl}
                          {...external}
                          className="about-button"
                        >
                          {design.directionsLabel}
                          <ArrowRight size={16} />
                        </a>
                      )}
                      <a className="about-contact-button" href="/contact#send-enquiry">
                        {design.contactLabel || "Contact dealer"}
                      </a>
                    </div>
                  </article>
                ))}
              </div>
              <DealerStateMap
                locations={locations}
                selected={current?.id}
                onSelect={setSelected}
              />
            </div>
          )}
          {!network.isLoading && !network.isError && !locations.length && (
            <p>No dealer locations available.</p>
          )}
        </section>
      )}
      {reviews?.enabled &&
        (reviews.items.length > 0 || writeReviewUrl) && (
          <section className="about-review-section">
            <div className="about-width about-customer-reviews">
              <header className="about-customer-heading">
                <h2>{reviews.heading || "What our customers say"}</h2>
                <span aria-hidden="true" />
              </header>
              <div className="about-customer-toolbar">
                <div className="about-customer-summary">
                  <svg className="about-google-mark" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.89-1.74 2.98-4.3 2.98-7.36Z"/><path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.04.96-3.38.96-2.6 0-4.8-1.76-5.59-4.13H3.07v2.59A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.41 13.91A6 6 0 0 1 6.1 12c0-.66.11-1.3.31-1.91V7.5H3.07A10 10 0 0 0 2 12c0 1.61.39 3.14 1.07 4.5l3.34-2.59Z"/><path fill="#EA4335" d="M12 5.96c1.47 0 2.79.5 3.82 1.49l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.93 5.5l3.34 2.59C7.2 7.72 9.4 5.96 12 5.96Z"/></svg>
                  <div><p>Customer reviews</p>{reviews.rating > 0 && <div className="about-customer-rating"><strong>{reviews.rating.toFixed(1)}</strong><Stars rating={reviews.rating} /></div>}</div>
                </div>
                <div className="about-customer-links">

                  {writeReviewUrl && <a className="about-customer-write" href={writeReviewUrl} {...external}>Write a review</a>}
                </div>
              </div>
              {reviews.items.length > 0 ? <div className="about-customer-list" aria-label="Customer reviews">

                <div className="about-customer-cards" role="region" aria-label="Customer reviews carousel" aria-roledescription="carousel" tabIndex={0}>
                  {reviews.items.map((r: any, i: number) => <article className="about-customer-card" key={i}>
                    {r.reviewUrl && <a className="about-review-external" href={r.reviewUrl} {...external} aria-label={`Open Google review link for ${r.name}`}><ArrowUpRight size={20} aria-hidden="true" /></a>}
                    <div className="about-review-avatar" aria-hidden="true">{String(r.name || "Customer").trim().split(/\s+/).map((word: string) => word[0]).slice(0, 2).join("")}</div>
                    <Quote className="about-review-quote" size={30} aria-hidden="true" />
                    <Stars rating={r.rating} />
                    <ReviewText text={r.text} name={r.name} onRead={() => setOpenReview(r)} />
                    <div className="about-review-author"><h3>{r.name}</h3>{r.date && <time dateTime={r.date}>{new Date(r.date + "T00:00:00").toLocaleDateString("en-GB")}</time>}</div>

                  </article>)}
                </div>

              </div> : <p className="about-customer-empty">Customer reviews will appear here once added.</p>}
            </div>

            <dialog ref={reviewDialog} className="about-review-dialog" aria-labelledby="full-review-title" onClose={() => setOpenReview(null)} onCancel={() => setOpenReview(null)}>
              <button type="button" className="about-review-close" aria-label="Close full review" onClick={() => reviewDialog.current?.close()}>×</button>
              {openReview && <><h3 id="full-review-title">{openReview.name}</h3><Stars rating={openReview.rating} /><p>{openReview.text}</p></>}
            </dialog>
          </section>
        )}
    </div>
  );
}
