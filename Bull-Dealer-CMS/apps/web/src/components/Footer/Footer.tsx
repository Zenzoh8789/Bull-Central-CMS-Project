import { Instagram } from "lucide-react";
import { Link } from "react-router-dom";
import defaults from "../../../../content/defaults.json";
import { useContent } from "../../services/useContent";
import "./Footer.css";

function Facebook() {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 21v-8h2.7l.4-3H14V8.1c0-.9.3-1.5 1.6-1.5H17V3.9c-.7-.1-1.4-.2-2.1-.2-2.2 0-3.9 1.4-3.9 4V10H8v3h3v8h3Z" /></svg>;
}
function Youtube() {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M21.6 7.2a3 3 0 0 0-2.1-2.1C17.7 4.6 12 4.6 12 4.6s-5.7 0-7.5.5a3 3 0 0 0-2.1 2.1A31 31 0 0 0 2 12a31 31 0 0 0 .4 4.8 3 3 0 0 0 2.1 2.1c1.8.5 7.5.5 7.5.5s5.7 0 7.5-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 22 12a31 31 0 0 0-.4-4.8ZM10 15.5v-7l6 3.5-6 3.5Z" clipRule="evenodd" /></svg>;
}
function Linkedin() {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.5 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM4 9h3v12H4V9Zm6 0h3v1.6c.7-1.1 1.7-1.9 3.5-1.9 3 0 4.5 1.9 4.5 5.1V21h-3v-6.5c0-1.8-.6-2.8-2.2-2.8-1.7 0-2.8 1.1-2.8 3.2V21h-3V9Z" /></svg>;
}
type FooterLink = { label: string; url: string };
type FooterGroup = { heading?: string; links?: FooterLink[] };
type FooterProduct = { id: string; name: string };
const socialLinks = [
  { key: "facebook", label: "Facebook", Icon: Facebook, url: "https://www.facebook.com/BULLMachinesIndia/" },
  { key: "youtube", label: "YouTube", Icon: Youtube, url: "https://www.youtube.com/c/BULLMachines" },
  { key: "linkedin", label: "LinkedIn", Icon: Linkedin, url: "https://www.linkedin.com/company/bull-machines-pvt-ltd/" },
  { key: "instagram", label: "Instagram", Icon: Instagram, url: "https://www.instagram.com/bull_machines/" },
] as const;

export function Footer() {
  const { products: p } = useContent();
  const f = defaults.footer;
  const headings = ["ABOUT US", "CONSTRUCTION EQUIPMENTS", "MEDIA"];
  const groups: FooterGroup[] = (f.groups ?? []).map((group, index) => ({
    ...group, heading: headings[index] ?? group.heading,
    links: index === 2 ? group.links.filter(link => link.label.trim().toLowerCase() !== "media") : group.links,
  }));
  const products: FooterProduct[] = (p?.items ?? []).filter((product: FooterProduct) => product.name.trim().toLowerCase() !== "ssfegfe");
  const text = f.copyright || "All Rights Reserved Bull Machines";
  const copyright = text.includes("©") ? text : `© ${new Date().getFullYear()} ${text}`;
  return (
    <footer id="contact" className="site-footer">
      <div className="footer-container">
        <div className="footer-grid">
          {groups.map((group, index) => {
            const isProducts = /construction\s+equipments?/i.test(group.heading || "");
            return (
              <div key={index} className={`footer-column ${isProducts ? "footer-products" : ""}`}>
                {group.heading && <h3 className="footer-heading">{group.heading}</h3>}
                <ul className="footer-link-list">
                  {isProducts
                    ? p?.enabled && products.map(product => (
                        <li key={product.id}><Link to={`/products/${encodeURIComponent(product.id)}`}>{product.name}</Link></li>
                      ))
                    : (group.links ?? []).map((link, linkIndex) => (
                        <li key={linkIndex}><a href={link.url}>{link.label}</a></li>
                      ))}
                </ul>
              </div>
            );
          })}
          <div className="footer-column footer-contact">
            <h2 className="footer-contact-heading">CONTACT US</h2>
            <address className="footer-address">
              <span>Bull Machines Pvt Ltd.,</span>
              <span>Trichy Road, Coimbatore</span>
              <span>641103, INDIA.</span>
            </address>
            {socialLinks.length > 0 && (
              <div className="footer-social">
                <h3 className="footer-social-heading">Follow Us</h3>
                <p className="footer-social-description">We are socially Connected</p>
                <div className="footer-social-links">
                  {socialLinks.map(({ key, label, Icon, url }) => (
                    <a key={key} className="footer-social-button" href={url} target="_blank" rel="noopener noreferrer" aria-label={`Visit our ${label} page`}>
                      <Icon />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="footer-container">
          <div className="footer-bottom-inner">
            <span className="footer-copyright">{copyright}</span>
            <img className="footer-logo" src="/Asset/Images/default/bull-logo.png" alt="BULL Machines" loading="lazy" />
          </div>
        </div>
      </div>
    </footer>
  );
}

