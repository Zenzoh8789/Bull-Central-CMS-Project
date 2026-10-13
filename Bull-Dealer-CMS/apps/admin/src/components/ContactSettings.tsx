import { Fields } from "./Fields";
import { MediaField } from "./MediaField";

export function ContactSettings({ section, value, template, media, onChange, onUploadingChange }: {
  section: string; value: any; template: any; media: any[];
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
    return <div className="purpose-editor"><section className="editor-card">
      <h3>Dealer branches</h3>
      <p className="notice">Add each branch under this dealer. Enter its district and state, address and contact details. Save and publish to show all enabled branches on the About page. Latitude and longitude are optional for exact map pins.</p>
      <Fields {...shared} path="locations" value={value} template={{ enabled: true, items: [{ enabled: true, title: "", name: "", state: "", district: "", address: "", phone: "", email: "", mapUrl: "", latitude: 0, longitude: 0 }] }} onChange={onChange} />
    </section></div>;
  }
  return <div className="purpose-editor"><section className="editor-card">
    <h3>Follow us</h3>
    <Fields {...shared} path="social" variant="contact-social" value={value} template={{ items: template.items }} onChange={next => onChange({ ...next, enabled: true })} />
  </section></div>;
}
