import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DeveloperForm from '@/components/DeveloperForm.vue';
import SendPanel from '@/components/SendPanel.vue';
import { countByQueue, researchLinks, selectApplications } from '@/lib/applications';
import { mostFollowed } from '@/lib/followers';
import { WHATS_NEW } from '@/lib/guide';
import { nameOf, ticks, totals } from '@/lib/stats';

const item = (leadId, nextAction, createdAt, extra) => ({ leadId, nextAction, createdAt, name: 'Inv', email: 'i@x.test', ...extra });
const items = [
  item('find-new', 'find_developer', '2026-12-10'),
  item('find-old', 'find_developer', '2026-12-01', { complexName: 'סלע' }),
  item('overdue', 'follow_up', '2026-12-12'),
  item('wait-late', 'waiting', '2026-12-02', { followUpAt: '2026-12-20' }),
  item('wait-soon', 'waiting', '2026-12-03', { followUpAt: '2026-12-15' }),
  item('done', 'none', '2026-12-04'),
];
const ids = (filters) => selectApplications(items, filters).map((a) => a.leadId);

describe('queues', () => {
  it('puts overdue follow-ups first, then the oldest', () => {
    expect(ids({ queue: 'todo' })).toEqual(['overdue', 'find-old', 'find-new']);
    expect(ids({ queue: 'waiting' })).toEqual(['wait-soon', 'wait-late']);
    expect(countByQueue(items)).toEqual({ todo: 3, waiting: 2, closed: 1, all: 6 });
  });
  it('filters by action and text', () => {
    expect(ids({ queue: 'todo', action: 'find_developer' })).toEqual(['find-old', 'find-new']);
    expect(ids({ queue: 'all', term: 'סלע' })).toEqual(['find-old']);
  });
});

it('ranks what people follow', () => {
  const people = [{ follows: [{ key: 'a' }, { key: 'b' }] }, { follows: [{ key: 'b' }] }];
  expect(mostFollowed(people)).toEqual([[{ key: 'b' }, 2], [{ key: 'a' }, 1]]);
});

it('statistics read clearly', () => {
  expect(ticks(1)).toEqual([0, 1]);
  expect(ticks(7)).toEqual([0, 2, 4, 6, 8]);
  expect(ticks(130)).toEqual([0, 50, 100, 150]);
  const day = { visits: 40, views: 90, requests: 1, followers: 0 };
  expect(totals([day, day]).conversion).toBe('2.5%');
  expect(totals([{ ...day, visits: 0 }]).conversion).toBe('–');
  expect([nameOf.countries('FR'), nameOf.countries('unknown'), nameOf.sources('google')]).toEqual(['France', 'Unknown', 'Google']);
});

it('the guide lists the newest changes first', () => {
  const dates = WHATS_NEW.map(([date]) => date);
  expect(dates).toEqual([...dates].sort().reverse());
});

it('research links skip what the project does not have', () => {
  const links = researchLinks({ complexName: 'סלע', city: 'חדרה', mavatUrl: null, mapUrl: null });
  expect(links).toHaveLength(2);
  expect(decodeURIComponent(links[0][1])).toContain('"סלע" חדרה');
});

describe('forms', () => {
  let calls;
  let reply;
  beforeEach(() => {
    calls = [];
    reply = () => [200, {}];
    vi.stubGlobal('fetch', vi.fn(async (url, { method, body }) => {
      const path = String(url).replace(/^.*\/api/, '');
      calls.push([method, path, body && JSON.parse(body)]);
      const [status, data] = reply(path);
      return new Response(JSON.stringify(data), { status });
    }));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('a changed address has to be verified again', async () => {
    const developer = { developerId: 'd', name: 'B', email: 'a@x.test', language: 'he', verifiedAt: '2026-12-01', autoSend: true };
    const w = mount(DeveloperForm, { props: { developer } });
    await w.find('input[type=email]').setValue('b@x.test');
    await flushPromises();
    await w.find('form').trigger('submit');
    await flushPromises();
    expect(calls[0][2]).toMatchObject({ email: 'b@x.test', verified: false, autoSend: false });
  });

  it('sends only what was previewed, and shows a failure instead of success', async () => {
    reply = (path) => (path.endsWith('/preview')
      ? [200, { to: 'sales@x.test', subject: 'S', text: 'Body', language: 'en' }]
      : [503, { error: 'Email is not set up on this server; nothing was sent', code: 'EMAIL_NOT_CONFIGURED' }]);
    const w = mount(SendPanel, { props: { application: { leadId: 'a', shareConsentAt: null } } });
    await flushPromises();
    expect(w.text()).toContain('has not agreed to share');
    await w.find('form').trigger('submit');
    await flushPromises();
    expect(calls.at(-1)).toEqual(['POST', '/admin/applications/a/send', { to: 'sales@x.test', note: '', resend: false }]);
    expect(w.text()).toContain('nothing was sent');
    expect(w.emitted('sent')).toBeUndefined();
  });
});
