// The API decides each application's next action; this file only words and orders it.
export const ACTIONS = {
  follow_up: { label: 'Follow up', help: 'The developer has not answered by the follow-up date.' },
  answer_investor: { label: 'Answer investor', help: 'The developer replied. Pass the answer on, then close the application.' },
  send: { label: 'Send to developer', help: 'The contact is verified. Check the email and send it.' },
  verify_contact: { label: 'Verify contact', help: 'Check that this is the right address for the project, then tick "verified".' },
  call_developer: { label: 'Call developer', help: 'There is no email address. Call them, or add an address to send the application.' },
  find_developer: { label: 'Find developer', help: 'Nobody has identified the developer of this project yet. You only need to do it once per project.' },
  handle_request: { label: 'Handle request', help: 'This request is for our own team, not for a developer.' },
  waiting: { label: 'Waiting', help: 'Waiting for the developer. The application comes back to your to-do list on the follow-up date.' },
  none: { label: 'Closed', help: 'Nothing left to do.' },
};

export const SERVICES = {
  project_info: 'Project enquiry',
  cost_estimate: 'Cost estimate',
  budget_search: 'Budget search',
  apartment_search: 'Help to find an apartment',
  due_diligence_pack: 'Due diligence pack',
  interim_property_management: 'Property management',
  partner_intro: 'Lawyer / mortgage introduction',
  membership_access: 'Membership access',
};

export const TIMELINES = { now: 'As soon as possible', six_months: 'Within 6 months', later: 'Later, looking around' };

export const QUEUES = [
  ['todo', 'To do', (a) => !['waiting', 'none'].includes(a.nextAction)],
  ['waiting', 'Waiting', (a) => a.nextAction === 'waiting'],
  ['closed', 'Closed', (a) => a.nextAction === 'none'],
  ['all', 'All', () => true],
];

export const countByQueue = (items) => Object.fromEntries(QUEUES.map(([key, , test]) => [key, items.filter(test).length]));

export function selectApplications(items, { queue = 'todo', action = '', term = '' }) {
  const test = QUEUES.find(([key]) => key === queue)[2];
  const words = term.trim().toLowerCase();
  const found = items.filter((a) => test(a) && (!action || a.nextAction === action) && (!words || [
    a.name, a.email, a.phone, a.complexName, a.project?.complexNameLatin, a.complexId, a.city, a.project?.cityName.en, a.developer?.name,
  ].some((v) => v?.toLowerCase().includes(words))));
  const order = Object.keys(ACTIONS);
  if (queue === 'todo') {
    // Closest to an answer first, then whoever has waited longest.
    return found.sort((a, b) => order.indexOf(a.nextAction) - order.indexOf(b.nextAction) || a.createdAt.localeCompare(b.createdAt));
  }
  if (queue === 'waiting') return found.sort((a, b) => (a.followUpAt ?? '').localeCompare(b.followUpAt ?? ''));
  return found.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

const STATUS = { new: 'reopened', sent: 'marked as sent to the developer', replied: 'developer replied', closed: 'closed' };

export function describe(entry) {
  switch (entry.type) {
    case 'note': return entry.text;
    case 'status': return `Status: ${STATUS[entry.to]}`;
    case 'follow_up': return `Follow-up moved to ${formatDay(entry.date)}`;
    case 'consent': return entry.given ? 'Recorded the investor\'s consent to share their details' : 'Removed the consent to share details';
    case 'sent': return `${entry.auto ? 'Sent automatically' : 'Sent'} to ${entry.developerName} (${entry.to}), ${entry.sharedDetails ? 'with' : 'without'} the investor's details`;
    case 'send_failed': return `Email to ${entry.to} was not sent${entry.reason === 'not_configured' ? ': email is not set up on this server' : ''}`;
    case 'auto_limit': return `Not sent automatically: ${entry.developerName} reached the daily limit`;
    default: return entry.type;
  }
}

export const formatDay = (iso) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(new Date(iso));
export const formatTime = (iso) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));

export function age(iso, now = Date.now()) {
  const days = Math.floor((now - Date.parse(iso)) / 86_400_000);
  return days < 1 ? 'today' : days === 1 ? '1 day' : `${days} days`;
}

/** Searches that usually reveal who is building a project. */
export function researchLinks(project) {
  const google = (words) => `https://www.google.com/search?q=${encodeURIComponent(words)}`;
  const place = `"${project.complexName}" ${project.city}`;
  return [
    ['Google: developer', google(`${place} פינוי בינוי יזם`)],
    ['Google: sales office', google(`${place} דירות חדשות משרד מכירות טלפון`)],
    project.mavatUrl && ['Official planning file (names the יזם)', project.mavatUrl],
    project.mapUrl && ['GovMap', project.mapUrl],
  ].filter(Boolean);
}
