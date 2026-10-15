import defaultContent from "@bull/content";
import { useCarouselSwipe } from "../../hooks/useCarouselSwipe";
import { useAppSelector } from "../../store/hooks";
import { useVisibleAutoplay } from "../../hooks/useVisibleAutoplay";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { asset } from "../../data/siteContent";
import { useContent } from "../../services/useContent";
import { VideoDialog } from "../VideoDialog/VideoDialog";
import "./Testimonials.css";

type OpenVideo = {
  id: string;
  description: string;
};

export function Testimonials() {
  const { testimonials: t } = useContent();
  const subtitle = t.subtitle ?? defaultContent.testimonials.subtitle;
  const menuOpen = useAppSelector(state => state.ui.menuOpen);

  const [active, setActive] = useState(0);
  const [video, setVideo] = useState<OpenVideo | null>(null);

  const lastManual = useRef(0);
  const count = t.items.length;

  const move = (index: number) => {
    if (!count) return;

    lastManual.current = Date.now();
    setActive(current => {
      const target = ((index % count) + count) % count;
      const currentIndex = ((current % count) + count) % count;
      let delta = target - currentIndex;
      if (delta > count / 2) delta -= count;
      if (delta < -count / 2) delta += count;
      return current + delta;
    });
  };

  const swipe = useCarouselSwipe(direction => move(active + direction), () => { lastManual.current = Date.now(); }, count > 1 && !menuOpen);
  const sectionRef = useVisibleAutoplay(() => {
    if (Date.now() - lastManual.current >= 4000) setActive(current => current + 1);
  }, 4000, t.enabled && count > 1 && !video);
  if (!t.enabled || !count) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      id="customer"
      className="testimonials"
      aria-label={t.heading}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          move(active + 1);
        }

        if (e.key === "ArrowLeft") {
          e.preventDefault();
          move(active - 1);
        }
      }}
    >
      {/* HEADING */}
      <header className="testimonials-intro"><h2>{t.heading}</h2>{subtitle && <p className="testimonials-subtitle">{subtitle}</p>}</header>
      <div className="testimonial-carousel"
        {...swipe}>
        {/* PREVIOUS */}
        {count > 1 && !menuOpen && <button
          type="button"
          className="carousel-arrow previous"
          aria-label="Previous customer videos"
          onClick={() => move(active - 1)}
        >
          <ChevronLeft size={32} />
        </button>}

        {/* CAROUSEL */}
        <div className="testimonial-strip">
          {(count === 1 ? [0] : [-4, -3, -2, -1, 0, 1, 2, 3, 4]).map((offset) => {
            const i = ((active + offset) % count + count) % count;
            const item = t.items[i];
            const { image, videoId: vid, alt, description } = item;

            const currentDescription =
              typeof description === "string" && description.trim()
                ? description.trim()
                : "";



            return (
              <button
                type="button"
                key={`testimonial:${active + offset}`}
                className={offset === 0 ? "testimonial active" : "testimonial"}
                data-position={offset}
                tabIndex={offset === 0 ? 0 : -1}
                aria-hidden={Math.abs(offset) > 3 ? true : undefined}
                aria-label={alt || `Play customer testimonial ${i + 1}`}
                onClick={() => {
                  /*
                   * Clicking side card:
                   * first move it to center.
                   *
                   * Clicking center card:
                   * open video.
                   */
                  if (offset !== 0) {
                    move(i);
                    return;
                  }

                  setVideo({
                    id: vid,
                    description: currentDescription,
                  });
                }}
              >
                {/* VIDEO THUMBNAIL */}
                <img
                  className="testimonial-image"
                  src={image || undefined}
                  alt={alt || ""}
                  loading="lazy"
                />

                {/* YOUTUBE PLAY */}
                <img
                  className="youtube-play"
                  src={asset("default/you-logo.png")}
                  alt=""
                  aria-hidden="true"
                />

                {/* DESCRIPTION */}
                <div className="testimonial-description">
                  {item.title && <h3>{item.title}</h3>}
                  {currentDescription && <p>{currentDescription}</p>}
                </div>
              </button>
            );
          })}
        </div>

        {/* NEXT */}
        {count > 1 && !menuOpen && <button
          type="button"
          className="carousel-arrow next"
          aria-label="Next customer videos"
          onClick={() => move(active + 1)}
        >
          <ChevronRight size={32} />
        </button>}
      </div>

      {/* DOTS */}
      <div className="carousel-dots">
        {t.items.map((_: any, i: number) => (
          <button
            type="button"
            key={i}
            aria-label={`Customer video ${i + 1}`}
            aria-current={i === ((active % count) + count) % count ? "true" : undefined}
            onClick={() => move(i)}
          />
        ))}
      </div>

      {/* VIDEO POPUP */}
      {video && (
        <VideoDialog
          video={video.id}
          description={video.description}
          onClose={() => setVideo(null)}
        />
      )}
    </section>
  );
}



