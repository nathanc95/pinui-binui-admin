// The text of the "How it works" page. UPDATE IT WITH EVERY FEATURE: change the part it touches and add a line
// on top of WHATS_NEW. The admins rely on this page to know what the app does today.
const SITE = 'https://pinuibinui.app';

/** [title, what it does, link, what it creates for the team] */
export const CUSTOMER_FEATURES = [
  ['Projects', 'The home page: official projects already being built or with permits, with a map, apartment numbers and the planning file.', `${SITE}/projects`],
  ['Planned projects', 'Official projects still being planned. Each has a score out of 100 and an estimated number of years before the new keys.', `${SITE}/investments`],
  ['Deals', 'Apartments your team adds. Only deals added by an admin appear, and the full details are for signed-in members.', `${SITE}/investments`],
  ['Cities', 'One page per city with all its projects and the official average prices.', `${SITE}/cities`],
  ['Request information', 'An email address is enough, no account needed. The customer gets a confirmation by email.', null, 'A new application and an email to contact@gtiproperty.com'],
  ['Cost simulator', 'Purchase tax, fees, mortgage and the total cash needed to buy as a non-resident. The customer can receive it by email.', `${SITE}/costs`, 'A new application and an email to contact@gtiproperty.com, once they ask for the estimate'],
  ['Budget finder', 'The customer enters their cash, in shekels, dollars or euros, and sees the highest price they can pay and the cities where the official average price fits. They can receive it by email.', `${SITE}/budget`, 'A new application with their budget and an email to contact@gtiproperty.com, once they ask for the result'],
  ['Apartment search', 'The customer adds criteria (city, price, rooms, size, floor, type, safe room, elevator, parking and more) and sees only the apartments for sale that match them all. The listings come from the Anglo-Saxon agency, with a link to the original. One click runs the same search on Yad2, Madlan and OnMap.', `${SITE}/search`],
  ['Apartment alerts', 'Customers save their search and get an email when a new apartment matches all of it, or when the price of a matching one goes down.', `${SITE}/search`, 'A new line in Followers, with their exact criteria'],
  ['Help to find an apartment', 'When the right apartment is not there, customers ask your team. They can add a phone number, a message and when they want to buy.', `${SITE}/search`, 'A new application with the criteria, what matches today, links to Yad2, Madlan and OnMap, and a reply already written in the customer\'s language'],
  ['Email alerts', 'Customers follow a project or a city and get an email when its official record changes. They confirm by email first and can stop at any time.', null, 'A new line in Followers'],
  ['French and English', 'Visitors from France see the French site directly. Others get their browser\'s language. The EN / FR buttons change it, and the site remembers.', `${SITE}/fr/projects`],
  ['Guides', 'Articles on Pinui-Binui, city prices, taxes and budgets. Four general guides, and a new automatic article every week.', `${SITE}/blog`],
  ['Report', 'Permits by city, from the official list, with a chart and a file to download. Made for journalists, lawyers and other websites to quote with a link to us. Its figures are frozen on the date shown and do not update by themselves.', `${SITE}/report`],
  ['About us', 'Who publishes the site, where the data comes from, how the score is calculated, how we use AI, and the address for the press.', `${SITE}/about`, 'Emails from the press and other websites to contact@gtiproperty.com'],
  ['Google', 'Every project, city and guide has its own page in both languages, with a title, a description and structured data for search engines.', `${SITE}/sitemap.xml`],
];

/** [key in /admin/status, title, when, what it does, what happens if it fails]. Hours are UTC. */
export const JOBS = [
  ['sync', 'Official projects', 'Every day at 03:00', 'Reads the government list of projects and records what changed.', 'The site keeps the previous data.'],
  ['alerts', 'Email alerts', 'Every day at 06:00', 'Writes to followers whose project or city changed, or who have a new or cheaper apartment for their search. One email per person, and none if nothing changed.', 'The emails are tried again the next day.'],
  ['articles', 'Weekly article', 'Every day at 07:00, publishes once a week', 'Writes an article from our official data, in English and French. It is published only if every number is in the data and a second AI check finds no problem. You get an email.', 'Nothing is published, and it tries another subject the next day.'],
  ['seo', 'Search engine check', 'Every day at 07:00', 'Reads the main pages the way Google does and announces new pages to Bing. Google finds them through the sitemap.', 'You get an email with the problems found.'],
  ['report', 'Google figures', 'Every day at 08:00', 'Asks Google which pages are in its index and tests the speed of the main ones, for the SEO page. Searches and clicks are read live when you open that page.', 'The SEO page keeps the previous figures.'],
  ['listings', 'Apartments for sale', 'Every day at 01:30, 07:30, 13:30 and 19:30', 'Reads the public listings of Anglo-Saxon: new and changed ones first, and every listing again each week. Apartments taken offline are removed.', 'The search keeps the apartments it has, and each one disappears after 21 days without a check. You get one email.'],
  ['rates', 'Euro and dollar rates', 'Every day at 14:00 and 20:00', 'Reads the official rates of the Bank of Israel, published on its working days.', 'The site keeps the previous rates. Shekel prices do not change.'],
  ['prices', 'City prices', 'Every day at 17:00', 'Looks for new average prices from Israel\'s statistics bureau, which publishes every three months.', 'The site keeps the previous prices.'],
];

/** [title, text, route name] */
export const DAILY_STEPS = [
  ['Open Applications', '"To do" holds everything that needs you. Each application shows one next step.', 'applications'],
  ['Find the developer', 'Add the contact once and mark it as verified. It is reused for every later application on that project.', 'developers'],
  ['Send the application', 'Check the email, then send. The investor\'s details are shared only if they agreed. For a developer you trust, sending can be automatic (10 a day at most).', 'applications'],
  ['Follow up', 'A sent application leaves the list and comes back after 5 days. Once the developer replies, answer the investor and close it.', 'applications'],
  ['Check what interests people', 'Statistics shows visits and the most viewed projects. Followers shows what people follow.', 'stats'],
  ['Once a week, open SEO', 'The top of the page says what to do, if anything. Below are the searches, positions, pages in Google and speed.', 'seo'],
];

export const GOOD_TO_KNOW = [
  ['The score', 'It is calculated from official data: planning status (35 points), permits issued (25), new apartments per old one (20), tax track (10) and building size (10). A project declared more than 7 years ago with no permit loses 15. A is 80 or more, B 55, C 30, D below. It is an estimate, never a promise.'],
  ['Currencies', 'Every price is in shekels, with euros and dollars beside it at the latest Bank of Israel rate. A customer\'s bank uses its own rate.'],
  ['Prices', 'They are city averages, not the price of a given apartment. The government list does not contain prices.'],
  ['Purchase tax', 'The cost simulator and the budget finder use the 8% rate for non-residents, a temporary rule until 10 February 2027. It must be checked and updated by then, in the guide on costs as well.'],
  ['Automatic articles', 'Each one says that AI wrote it. Subjects are cities, budgets and, when enough projects changed, a monthly report. After that, the oldest articles are renewed with new figures. Read the email you get and hide the article on the Articles page if something is wrong.'],
  ['Apartment search', 'We only copy listings from sites that allow it. Yad2, Madlan, OnMap, Homeless, Janglo, RE/MAX and Homeland forbid it in their terms, so the search only links to the first three. We show facts, never the photos or descriptions, which belong to the agency. An apartment is left out when its listing does not mention something the customer asked for. If Anglo-Saxon ever refuses the reading, ask them for permission: do not work around it.'],
  ['Apartment alerts', 'They cover the Anglo-Saxon listings on our site, not Yad2, Madlan or OnMap. Apartments found while the list is loaded for the first time are not announced as new. What people save shows you which cities and budgets are in demand, which is useful when you talk to agencies.'],
  ['Help requests', 'Answer quickly: the customer chose this because they did not find it alone. Helping people for free is one thing; asking for a commission on a sale in Israel generally requires a broker\'s licence, so check with a lawyer first.'],
  ['SEO page', 'Google\'s figures come from Search Console, about two days late. Penalties, security alerts and the full list of links are only in Search Console: the page links to them. Speed scores move by a few points from day to day: act only when one stays below 90.'],
  ['Email limits', 'Customers get at most 3 emails a day per address and 100 a day in total. Your inbox gets at most 100 information, estimate or budget requests a day. Every request stays in Applications, even without an email.'],
  ['Who can sign in here', 'Only Google accounts on the allowed list. Membership on the Users page opens deal details on the website, not this admin.'],
  ['Follower emails', 'They agreed to alerts only. Do not add them to other marketing lists.'],
];

/** Newest first: [date, what changed] */
export const WHATS_NEW = [
  ['2026-12-23', 'A report on permits by city and a page about us and our method, so that other websites can quote the site and link to it.'],
  ['2026-12-23', 'Each project page now explains its project in a few sentences: where it stands, what comes next, how it compares with its city, the expected years to keys and the city\'s prices, plus the changes recorded and similar projects nearby. Written from the official data, for visitors and for Google.'],
  ['2026-12-21', 'Faster website, 96 to 100 out of 100 in speed tests: pages show their text at once, and a city with many projects lists them a few at a time instead of freezing phones. Small labels are a little larger, easier to read on a phone.'],
  ['2026-12-17', 'Apartment search: customers add their criteria and see only the apartments for sale that match all of them, with the same search on Yad2, Madlan and OnMap. They can save the search as an email alert, or ask your team for help.'],
  ['2026-12-16', 'SEO page: Google searches, positions, pages in the index, speed and what to do next, all in one place.'],
  ['2026-12-16', 'Guides on the website, one automatic article a week, the Articles page here and a daily search engine check.'],
  ['2026-12-15', 'Every price shows shekels, euros and dollars, at official rates updated every day.'],
  ['2026-12-15', 'Budget finder: customers see what their cash can buy, and you receive their budget.'],
  ['2026-12-15', 'Pages for Google in French and English, one page per city, French shown directly to visitors from France.'],
  ['2026-12-15', 'Statistics and this guide.'],
  ['2026-12-15', 'Email alerts on projects and cities, with the Followers page.'],
  ['2026-12-15', 'Cost simulator, confirmation emails, project names in Latin letters, daily price check.'],
  ['2026-12-15', 'Average prices by city, all planned projects with their score, information requests without an account.'],
  ['2026-12-13', 'Application management and developer directory.'],
];
