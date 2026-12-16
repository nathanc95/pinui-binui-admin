const number = (n) => Math.round(n).toLocaleString('en');
const percent = (n) => `${(n * 100).toFixed(1)}%`;

/** "+12%" against the period before. `good` says whether the change is welcome; null when there is nothing to compare. */
export function change(now, before, { lowerIsBetter = false, points = false } = {}) {
  if (!before || !now) return null;
  const difference = points ? now - before : (now - before) / before;
  const text = points ? Math.abs(difference).toFixed(1) : `${Math.abs(Math.round(difference * 100))}%`;
  if (Number.parseFloat(text) === 0) return { text: 'Same as before', good: null };
  const up = difference > 0;
  const word = lowerIsBetter ? (up ? 'worse' : 'better') : (up ? 'more' : 'less');
  return { text: `${text} ${word} than before`, good: up !== lowerIsBetter };
}

/** [label, value, help, change] */
export function searchTiles({ total, previous }) {
  return [
    ['Clicks', number(total.clicks), 'Visits that came from a Google search', change(total.clicks, previous.clicks)],
    ['Times shown', number(total.impressions), 'Times the site appeared in results', change(total.impressions, previous.impressions)],
    ['Click rate', total.impressions ? percent(total.ctr) : '–', 'Clicks divided by times shown', change(total.ctr, previous.ctr)],
    ['Average position', total.impressions ? total.position.toFixed(1) : '–', '1 is the top. The first page is about 1 to 10', change(total.position, previous.position, { lowerIsBetter: true, points: true })],
  ];
}

export const resultRow = (r) => [number(r.clicks), number(r.impressions), percent(r.ctr), r.position.toFixed(1)];

export const KINDS = { main: 'Main pages', blog: 'Guides', cities: 'Cities', complexes: 'Projects', home: 'Home page' };

/** What Google's own words mean, and whether to act. First match wins. */
const STATES = [
  [/unknown to google/i, 'Google has not found this page yet. Normal on a new site.'],
  [/^discovered/i, 'Google knows the address and will read it later. Normal on a new site.'],
  [/^crawled/i, 'Google read the page and did not keep it, usually because it says too little that is unique.'],
  [/duplicate|alternate/i, 'Google shows another address for the same content.'],
  [/redirect/i, 'The address sends to another page.'],
  [/not found|404/i, 'The page did not exist when Google came.'],
  [/server error|5xx/i, 'The site did not answer when Google came.'],
  [/noindex|blocked/i, 'The site told Google not to use this page.'],
];
export const explainState = (state) => STATES.find(([test]) => test.test(state))?.[1] ?? 'Google\'s own wording. Open Search Console for details.';

/** Google's thresholds for its speed score. */
export const speedLevel = (score) => (score == null ? ['–', 'Not measured', 'text-muted'] : score >= 90 ? ['✓', 'Good', 'text-tier-a'] : score >= 50 ? ['~', 'To improve', 'text-tier-c'] : ['!', 'Slow', 'text-tier-d']);

const regions = new Intl.DisplayNames('en', { type: 'region' });
// Search Console gives three-letter codes; only the likely ones need a name.
const COUNTRIES = { fra: 'FR', isr: 'IL', usa: 'US', gbr: 'GB', bel: 'BE', che: 'CH', can: 'CA', deu: 'DE', esp: 'ES', ita: 'IT', nld: 'NL', lux: 'LU', mco: 'MC', mar: 'MA', aus: 'AU', zaf: 'ZA', bra: 'BR', arg: 'AR', ind: 'IN', are: 'AE' };
export const countryName = (code) => (COUNTRIES[code] ? regions.of(COUNTRIES[code]) : code === 'zzz' ? 'Unknown' : code.toUpperCase());

/** Direct links to what Google shows only in Search Console. */
export function consoleLinks(site) {
  const open = (page) => `https://search.google.com/search-console/${page}?resource_id=${encodeURIComponent(site)}`;
  return [
    ['Penalties', 'Manual actions taken by Google against the site. It should say "No issues detected". Google also emails the owner.', open('manual-actions')],
    ['Security', 'Hacked pages or malware. It should say "No issues detected". Google also emails the owner.', open('security-issues')],
    ['All links to the site', 'The full list of websites that link to us.', open('links')],
    ['Speed for real visitors', 'Measured on Chrome users. Empty until enough people visit.', open('core-web-vitals')],
  ];
}
