import { ContactSettings } from "./ContactSettings";
import { BannerEditor } from "./BannerEditor";
import { Fields } from "./Fields";
import "../styles/section-fields.css";

type Props = {
  section: string;
  variant?: string;
  value: any;
  template: any;
  media: any[];
  onChange: (value: any) => void;
  onUploadingChange: (busy: boolean) => void;
};
export function SectionFields({
  section,
  variant,
  value,
  template,
  media,
  onChange,
  onUploadingChange,
}: Props) {
  const shared = { media, onUploadingChange };
  if (section === "about") {
    const key = variant && variant !== "intro" ? variant : null;
    return <section className="editor-card">
      {key === "journey" && <p className="notice">Each item creates one card: Heading appears at the top, Value is the large number, and Caption appears below. Add three items for the three-card layout.</p>}
      {key === "services" && <p className="notice">Each item creates one support row. Enter its service heading and description. Rows appear in the same order as this list.</p>}
      {key === "network" && <p className="notice">Reach Us automatically shows active dealers in this dealer's state. Manage state, district and address in Dealers; publish phone/email under Contact US → Dealer location.</p>}
      {key === "reviews" && <p className="notice">Enter actual published customer reviews and the dealer's Google review links. No sample ratings are shown on the website. Submit a Review opens Review link; View All opens View all link.</p>}
      {!key ? <div className="home-introduction-layout">
        <div className="home-introduction-content">
          <Fields {...shared} path="about" value={value} template={{ heading: "", text: "" }} onChange={onChange} />
          <Fields {...shared} path="about.design" variant="home-explore" value={value.design} template={{ homeButtonLabel: "", homeButtonUrl: "" }} onChange={next => onChange({ ...value, design: { ...value.design, ...next } })} />
        </div>
        <div className="home-introduction-media"><Fields {...shared} path="about" value={value} template={{ image: "", alt: "" }} onChange={onChange} /></div>
      </div> : <Fields {...shared} path={`about.${key}`} value={value[key]} template={key === "journey" ? { ...template[key], stats: [{ label: "", value: "", caption: "" }] } : template[key]} onChange={next => onChange({ ...value, [key]: next })} />}

    </section>;
  }
  if (section === "deliveryMedia") return <section className="editor-card"><Fields {...shared} path="deliveryMedia.items" value={value.items} template={template.items} onChange={(items) => onChange({ ...value, items })} /></section>;
  if (section === "banners")
    return (
      <BannerEditor
        value={value}
        onChange={onChange}
        onUploadingChange={onUploadingChange}
      />
    );
  if (section === "products") {
    const index = variant === "skid" ? 1 : 0;
    const category = value.categories[index];
    const items = value.items.filter((item: any) => item.category === category.category);
    return (
      <div className="purpose-editor">
        <section className="editor-card">
          <h3>Section heading & content</h3>
          <Fields {...shared} path={`products.categories.${index}`} value={category} template={template.categories[index]}
            onChange={(next) => onChange({ ...value, categories: value.categories.map((c: any, i: number) => i === index ? next : c) })} />
        </section>
        <section className="editor-card">
          <h3>{category.category}</h3>
          <Fields {...shared} path="products.items" variant={index === 0 ? "backhoe" : "catalogue"} value={items} template={template.items}
            onChange={(next) => onChange({ ...value, items: [
              ...value.items.filter((item: any) => item.category !== category.category),
              ...next.map((item: any) => ({ ...item, category: category.category, menuLabel: item.name, menuImage: item.image, showInMenu: true })),
            ] })} />
        </section>
      </div>
    );
  }
  if (section === "contact" || ["social", "location"].includes(variant || ""))
    return <ContactSettings section={section} value={value} template={template} media={media} onChange={onChange} onUploadingChange={onUploadingChange} />;
  return (
    <div className={`purpose-editor purpose-${section}`}>
      <Fields
        {...shared}
        path={section}
        value={value}
        template={template}
        onChange={onChange}
      />
    </div>
  );
}
