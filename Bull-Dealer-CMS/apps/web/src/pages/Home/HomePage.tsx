import { BucketOptions } from "../../components/BucketOptions/BucketOptions";
import { Hero } from "../../components/Hero/Hero";
import { Statistics } from "../../components/Statistics/Statistics";
import { DealerAbout } from "../../components/DealerAbout/DealerAbout";
import { EquipmentCatalogue } from "../../components/EquipmentCatalogue/EquipmentCatalogue";
import { Testimonials } from "../../components/Testimonials/Testimonials";
import { News } from "../../components/News/News";

import { useContent } from "../../services/useContent";
import {
  Service,
  Gallery,
  Downloads,
} from "../../components/ExtraSections/ExtraSections";
export function HomePage() {
  const { pageLayout } = useContent();

  const components: Record<string, React.ReactNode> = {
    banners: <Hero />,
    statistics: <Statistics />,
    about: <DealerAbout />,
    equipment: <EquipmentCatalogue />,
    service: <Service />,
    testimonials: <Testimonials />,
    news: <News />,
    gallery: <Gallery />,
    downloads: <Downloads />,
  };
  const p = pageLayout.enabled
    ? pageLayout
    : {
        sections: Object.keys(components).map((key) => ({
          key,
          visible: true,
        })),
      };
  return (
    <div className="home-page">
      
      {p.sections
        .filter((s: any) => s.visible && s.key !== "testimonials")
        .map((s: any) => (
          <div key={s.key}>{components[s.key]}{s.key === "equipment" && <><BucketOptions />{p.sections.some((section: any) => section.key === "testimonials" && section.visible) && <Testimonials />}</>}</div>
        ))}
    </div>
  );
}
