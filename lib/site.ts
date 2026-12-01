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
  streetAddress: '', // TODO: street address (footer + Google schema)
  postalCode: '',
  hours: 'Mon–Fri, 8 AM–5 PM Pacific', // TODO: confirm real hours
  hoursSchema: { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '17:00' },
  licenseNumber: '', // TODO: WA insurance producer license # (required before launch)
  legalName: 'Rhino Insurance Group', // TODO: confirm exact legal entity name (e.g. '... LLC')
  googleReviewsUrl: '',
  carriers: [] as string[], // only carriers you are actually appointed with
};

// One set of promises, used everywhere so the copy never contradicts itself.
export const promise = {
  apply: 'Apply in about 5 minutes',
  quote: 'Quote in 20–30 minutes during business hours',
  issue: 'Pay, e-sign, and get your bond the same day',
};
