import { useVisibleAutoplay } from "../../hooks/useVisibleAutoplay";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "./BucketOptions.css";

// Built-in catalogue: deliberately independent of CMS content.
const bucketOptions = [
  { image: "6in1 open.png", name: "6 IN 1 OPEN\nBUCKET" },
  { image: "14 feet ext bale.PNG", name: "14 FEET\nEXT BALE" },
  { image: "14 ft HD HV.png", name: "14 FT HD HV\nBUCKET" },
  { image: "Bagasse Dozer.PNG", name: "BAGASSE DOZER" },
  { image: "Industrial Excavator Bucket Assembly.png", name: "BACKHOE\nBUCKET" },
  { image: "1-8 X 4 BHL All Attachments.png", name: "TRENCH BUCKET" },
  { image: "Bale Grabber.png", name: "BALE GRABBER" },
  { image: "Booster bucket.png", name: "BOOSTER BUCKET" },
  { image: "Booster-Bucket.png", name: "BOOSTER BUCKET" },
  { image: "Concrete-Mixer.png", name: "CONCRETE MIXER" },
  { image: "Grabbing Fork.png", name: "GRABBING FORK" },
  { image: "HDHV.png", name: "HDHV BUCKET" },
  { image: "Log fork.png", name: "LOG FORK" },
  { image: "Rock-breaker.png", name: "ROCK BREAKER" },
  { image: "Sugacane loader CE.png", name: "SUGARCANE LOADER CE" },
].sort((first, second) =>
  first.name.replace(/\n/g, " ").localeCompare(second.name.replace(/\n/g, " "), "en", { numeric: true })
);

export function BucketOptions() {
  const [active, setActive] = useState(2);
  const touchStart = useRef<number | null>(null);
  const slide = (direction: number) => setActive(current => (current + direction + bucketOptions.length) % bucketOptions.length);
  const interact = (direction: number) => slide(direction);
  const sectionRef = useVisibleAutoplay(() => slide(1), 2400, true);
  return (
    <section ref={sectionRef} id="bucket-options" className="bucket-options" aria-label="Bucket options">
      <div className="bucket-options-inner">
        <header className="bucket-options-heading">
          <h2>BUCKET OPTIONS</h2>
          <p>Different types of application specific quick interchangeable loader bucket options. Booster Bucket, Bale Grabber, Grabbing Fork and many more...</p>
        </header>
        <div className="bucket-options-carousel" role="region" aria-label="Bucket options carousel" aria-roledescription="carousel"
          onTouchStart={event => { touchStart.current = event.touches[0].clientX; }}
          onTouchEnd={event => { if (touchStart.current !== null) { const distance = touchStart.current - event.changedTouches[0].clientX; if (Math.abs(distance) > 40) interact(distance > 0 ? 1 : -1); } touchStart.current = null; }}>
          <button type="button" className="bucket-options-arrow previous" aria-label="Previous bucket options" aria-controls="bucket-options-track" onClick={() => interact(-1)}><ChevronLeft size={32} strokeWidth={1.5} aria-hidden="true" /></button>
          <ul id="bucket-options-track" className="bucket-options-grid" tabIndex={0} aria-label="Bucket options; use left and right arrow keys" onKeyDown={event => { if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); interact(event.key === "ArrowRight" ? 1 : -1); } }}>
            {bucketOptions.map((bucket, index) => {
              const offset = (index - active + bucketOptions.length + 7) % bucketOptions.length - 7;
              return (
                <li key={bucket.image} className={`bucket-option slot-${Math.max(-3, Math.min(3, offset))}`} aria-hidden={Math.abs(offset) > 2} aria-current={offset === 0 ? "true" : undefined}>
                  <div className="bucket-product-stage">
                    <img src={`/Asset/Images/default/bucket-options/${encodeURIComponent(bucket.image)}`} alt={bucket.name.replace(/\n/g, " ")} loading="lazy" decoding="async" width="400" height="400" />
                    <span className="bucket-product-base" aria-hidden="true" />
                  </div>
                  <h3>{bucket.name.replace(/\n/g, " ")}</h3>
                </li>
              );
            })}
          </ul>
          <button type="button" className="bucket-options-arrow next" aria-label="Next bucket options" aria-controls="bucket-options-track" onClick={() => interact(1)}><ChevronRight size={32} strokeWidth={1.5} aria-hidden="true" /></button>
        </div>
        <a className="bucket-options-link" href="https://www.bullindia.com/construction-equipments.php" target="_blank" rel="noopener noreferrer">VIEW PRODUCT</a>
      </div>
    </section>
  );
}