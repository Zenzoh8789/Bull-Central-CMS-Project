import {normalizeBanners} from './banners.mjs';
import defaults from './defaults.json' with { type: 'json' };
/** Upgrade only newly introduced fields; leave existing validation failures intact. */
function normalizeEditorSection(key, value, related = {}) {
  if(key==='banners')return normalizeBanners(value);
  const doc = structuredClone(value);
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return doc;
  if (key === 'locations' && Array.isArray(doc.items)) doc.items = doc.items.map(item => item && typeof item === 'object' && !Array.isArray(item) ? { latitude: 0, longitude: 0, state: "", district: "", phone2: "", ...item } : item);
  if (key === 'dealerContact' && doc.phone2 === undefined) doc.phone2 = '';
  if (key === 'about') {
    if (doc.reviews && typeof doc.reviews === 'object') delete doc.reviews.googlePlaceId;
    if (doc.journey && typeof doc.journey === 'object') delete doc.journey.highlights;
    for (const name of ['journey', 'services', 'network', 'reviews', 'design']) {
      if (doc[name] === undefined) doc[name] = structuredClone(defaults.about[name]);
      else if (doc[name] && typeof doc[name] === 'object' && !Array.isArray(doc[name])) doc[name] = { ...structuredClone(defaults.about[name]), ...doc[name] };
    }
  }
  if (key === 'about' && Array.isArray(doc.reviews?.items)) doc.reviews.items = doc.reviews.items.map(item => item && typeof item === 'object' && !Array.isArray(item) ? { reviewUrl: '', ...item } : item);
  if (key === 'about' && Array.isArray(doc.journey?.stats)) doc.journey.stats = doc.journey.stats.map(item => item && typeof item === 'object' ? { caption: '', ...item } : item);
  if (key === 'seo') for (const name of ['keywords', 'robots', 'author', 'themeColor', 'socialTitle', 'socialDescription', 'siteName', 'locale']) if (doc[name] === undefined) doc[name] = defaults.seo[name];
  if (key === 'statistics' && Array.isArray(doc.items)) doc.items = Array.from({length:5}, (_,i) => { const item = doc.items[i] ?? structuredClone(defaults.statistics.items[i]); return item && typeof item === 'object' && !Array.isArray(item) ? { ...item, label: item.label === "Customers Served" ? "Satisfied Customers" : item.label, image: defaults.statistics.items[i].image } : item; });
  if (key === 'products') {
    if (Array.isArray(doc.items)) doc.items = doc.items.map(item => item && typeof item === 'object' && !Array.isArray(item) ? { alt: '', menuAlt: '', newStyle: false, productModel: '', ...item } : item);
    if (doc.categories === undefined) doc.categories = structuredClone(related.equipment?.categories || defaults.equipment.categories);
    if (doc.menuHeading === undefined) doc.menuHeading = related.navigation?.productsLabel || defaults.navigation.productsLabel;
  }
  if (key === 'testimonials' && doc.subtitle === undefined) doc.subtitle = defaults.testimonials.subtitle;
  if (key === 'testimonials' && Array.isArray(doc.items)) doc.items = doc.items.map(item => item && typeof item === 'object' ? { title:'', description:'', ...item } : item);
  if (key === 'social' && Array.isArray(doc.items)) {
    const platforms = [
      ['Instagram', /instagram|instagr\.am/i],
      ['Facebook', /facebook|fb\.com|fb\.me/i],
      ['YouTube', /youtube|youtu\.be/i],
      ['LinkedIn', /linkedin/i],
    ];
    doc.items = platforms.map(([label, pattern]) => {
      const matches = doc.items.filter(item => item && pattern.test(String(item.label || '') + ' ' + String(item.url || '')));
      const saved = matches.find(item => typeof item.url === 'string' && item.url.trim()) || matches[0];
      return { label, url: saved && typeof saved.url === 'string' ? saved.url : '' };
    });
  }
  return doc;
}
function youtubeId(input) {
  const text = String(input || '').trim();
  if (/^[\w-]{11}$/.test(text)) return text;
  const source = text.startsWith('<iframe') ? text.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1] : text;
  if (!source) return null;
  try {
    const url = new URL(source);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    const host = url.hostname.toLowerCase();
    let id;
    if (host === 'youtu.be') id = url.pathname.split('/')[1];
    else if (['youtube.com','www.youtube.com','m.youtube.com','youtube-nocookie.com','www.youtube-nocookie.com'].includes(host)) id = url.pathname === '/watch' ? url.searchParams.get('v') : /^\/(embed|shorts|live)\//.test(url.pathname) ? url.pathname.split('/')[2] : null;
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}
export { normalizeEditorSection, youtubeId };
