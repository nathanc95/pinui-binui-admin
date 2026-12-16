import { expect, it } from 'vitest';
import { change, consoleLinks, countryName, explainState, searchTiles } from '@/lib/seo';

it('says whether a change is welcome', () => {
  expect(change(120, 100)).toEqual({ text: '20% more than before', good: true });
  expect(change(50, 100)).toEqual({ text: '50% less than before', good: false });
  expect(change(4, 6.5, { lowerIsBetter: true, points: true })).toEqual({ text: '2.5 better than before', good: true });
  expect(change(9, 6, { lowerIsBetter: true, points: true }).good).toBe(false);
  expect(change(5, 0)).toBeNull();
  expect(change(100, 100).good).toBeNull();
});

it('shows no rate or position when Google has not shown the site', () => {
  const none = { clicks: 0, impressions: 0, ctr: 0, position: 0 };
  expect(searchTiles({ total: none, previous: none }).map((t) => [t[1], t[3]])).toEqual([['0', null], ['0', null], ['–', null], ['–', null]]);
});

it('explains Google\'s words', () => {
  expect(explainState('Discovered - currently not indexed')).toContain('read it later');
  expect(explainState('Duplicate, Google chose different canonical than user')).toContain('another address');
  expect(countryName('fra')).toBe('France');
  expect(countryName('xyz')).toBe('XYZ');
  expect(consoleLinks('sc-domain:pinuibinui.app')[0][2]).toBe('https://search.google.com/search-console/manual-actions?resource_id=sc-domain%3Apinuibinui.app');
});
