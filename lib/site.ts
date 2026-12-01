// Business details used across the site. Empty values are simply not shown,
// so nothing placeholder-looking ever reaches the live site.
export const site = {
  name: 'Rapid Surety',
  url: process.env.SITE_URL || 'https://rapidsurety.com',
  phone: '(800) 700-9181',
  phoneHref: 'tel:+18007009181',
  smsHref: 'sms:+18007009181', // set to '' if the 800 number can't receive texts
  email: 'info@rapidsurety.com',
  city: 'Tukwila',
  region: 'WA',
  streetAddress: '', // not shown on the site, per Eduard (office: 6100 Southcenter Blvd, 98188)
  postalCode: '',
  hours: 'Mon–Fri, 8 AM–5 PM Pacific', // TODO: confirm real hours
  hoursSchema: { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '17:00' },
  licenseNumber: '1364653', // WAOIC agency license (NPN 22229265)
  legalName: 'Rhino Insurance Group LLC',
  googleReviewsUrl: '',
  carriers: [] as string[], // only carriers you are actually appointed with
  // Wholesalers / MGAs used to place bonds (internal; shown in the admin quote builder only)
  markets: ['Propeller Bonds', 'Bond Exchange', 'BTIS'],
  // Carriers shown in the "Trusted Bond Partners" strip (reached through the markets above).
  // Logos live in /public/partners; width/height are the file's pixel size.
  partners: [
    { name: 'The Hartford', src: '/partners/hartford.webp', w: 136, h: 96 },
    { name: 'Travelers', src: '/partners/travelers.webp', w: 446, h: 96 },
    { name: 'CNA Surety', src: '/partners/cna.webp', w: 691, h: 96 },
    { name: 'Nationwide', src: '/partners/nationwide.webp', w: 316, h: 96 },
    { name: 'Liberty Mutual', src: '/partners/liberty-mutual.webp', w: 334, h: 96 },
  ],
};

// One set of promises, used everywhere so the copy never contradicts itself.
export const promise = {
  apply: 'Apply in about 5 minutes',
  quote: 'Quote in 20–30 minutes during business hours',
  issue: 'Pay, e-sign, and get your bond the same day',
};
