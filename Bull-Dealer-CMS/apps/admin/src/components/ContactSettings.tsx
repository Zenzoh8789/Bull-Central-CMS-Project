import { Fields } from "./Fields";
import { MediaField } from "./MediaField";

export function ContactSettings({ section, dealer, value, template, media, onChange, onUploadingChange }: {
  dealer?: any; section: string; value: any; template: any; media: any[];
  onChange: (value: any) => void; onUploadingChange: (busy: boolean) => void;
}) {
  const shared = { media, onUploadingChange };
  if (section === "contact") return (
    <div className="purpose-editor"><section className="editor-card contact-banner-card">
      <h3>Page banner</h3>
      <div className="field"><label htmlFor="field-contact.banner">Banner</label>
        <MediaField {...shared} id="field-contact.banner" label="Banner" value={value.banner} allowRemove={false} onChange={banner => onChange({ ...value, banner })} />
      </div>
      <label className="field" htmlFor="field-contact.bannerAlt">Alt tag
        <input id="field-contact.bannerAlt" type="text" maxLength={500} value={value.bannerAlt || ""} onChange={e => onChange({ ...value, bannerAlt: e.target.value })} />
      </label>
    </section></div>
  );
  if (section === "locations") {
    const main = value.items?.[0] || {};
    const branches = (value.items || []).slice(1);
    return <div className="purpose-editor">
      <section className="editor-card">
        <h3>Dealer location</h3>
        <Fields {...shared} path="locations.main" value={main} template={{ name: "", state: "", district: "", address: "", mapUrl: "" }} onChange={next => onChange({ ...value, items: [{ ...main, ...next }, ...branches] })} />
      </section>
      <section className="editor-card">
        <h3>Sub branches</h3>
        <Fields {...shared} path="locations.items" value={branches} template={[{ enabled: true, title: "", name: "", state: "", district: "", address: "", phone: "", phone2: "", email: "", mapUrl: "" }]} onChange={items => onChange({ ...value, items: [main, ...items] })} />
      </section>
    </div>;
  }
  return <div className="purpose-editor"><section className="editor-card">
    <h3>Follow us</h3>
    <Fields {...shared} path="social" variant="contact-social" value={value} template={{ items: template.items }} onChange={next => onChange({ ...next, enabled: true })} />
  </section></div>;
}
