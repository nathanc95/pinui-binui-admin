/** Round steps for the axis: at most four, always whole visitors. */
export function ticks(max) {
  const size = 10 ** Math.floor(Math.log10(Math.max(1, max / 4)));
  const step = [1, 2, 5, 10].map((n) => n * size).find((s) => s * 4 >= max);
  return Array.from({ length: Math.max(1, Math.ceil(max / step)) + 1 }, (_, i) => i * step);
}

const sum = (days, key) => days.reduce((total, day) => total + day[key], 0);

export function totals(days) {
  const visits = sum(days, 'visits');
  const requests = sum(days, 'requests');
  return {
    visits,
    views: sum(days, 'views'),
    requests,
    followers: sum(days, 'followers'),
    // Requests received before visits were counted would inflate the rate.
    conversion: visits ? `${Math.round((sum(days.filter((d) => d.visits), 'requests') / visits) * 1000) / 10}%` : '–',
  };
}

const PAGES = {
  projects: 'Projects being built', investments: 'Planned projects and deals', deal: 'One deal', complex: 'One project',
  cities: 'All cities', city: 'One city', costs: 'Cost simulator', budget: 'Budget finder', search: 'Apartment search', blog: 'All guides', article: 'One guide', alerts: 'Follower\'s alerts', login: 'Sign in',
};
const regions = new Intl.DisplayNames('en', { type: 'region' });
export const nameOf = {
  pages: (name) => PAGES[name] ?? name,
  countries: (name) => (/^[A-Z]{2}$/.test(name) ? regions.of(name) : 'Unknown'),
  languages: (name) => (name === 'fr' ? 'French' : 'English'),
  sources: (name) => ({ direct: 'Direct or unknown', x: 'X', linkedin: 'LinkedIn', whatsapp: 'WhatsApp', 'ai assistants': 'AI assistants', 'other sites': 'Other sites' })[name]
    ?? name[0].toUpperCase() + name.slice(1),
};
