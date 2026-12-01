export const STATUSES = ['submitted', 'in_review', 'info_requested', 'quoted', 'accepted', 'paid', 'issued', 'filed', 'declined', 'withdrawn'] as const;
export type Status = (typeof STATUSES)[number];

export const statusLabel: Record<Status, string> = {
  submitted: 'Submitted',
  in_review: 'In review',
  info_requested: 'Info needed',
  quoted: 'Quoted',
  accepted: 'Quote accepted',
  paid: 'Paid',
  issued: 'Bond issued',
  filed: 'Filed',
  declined: 'Declined',
  withdrawn: 'Withdrawn',
};

// What the client sees on their timeline
export const clientStatusText: Record<Status, string> = {
  submitted: 'Application submitted',
  in_review: 'A licensed agent is reviewing your application',
  info_requested: 'We need a little more information',
  quoted: 'Your quote is ready',
  accepted: 'You accepted your quote',
  paid: 'Payment received',
  issued: 'Your bond was issued',
  filed: 'Your bond was filed',
  declined: 'Application declined',
  withdrawn: 'Application withdrawn',
};

// The happy path shown as a progress list in the client portal
export const clientSteps: { status: Status; label: string }[] = [
  { status: 'submitted', label: 'Submitted' },
  { status: 'in_review', label: 'In review' },
  { status: 'quoted', label: 'Quote ready' },
  { status: 'accepted', label: 'Accepted' },
  { status: 'paid', label: 'Paid' },
  { status: 'issued', label: 'Bond issued' },
  { status: 'filed', label: 'Filed with the state' },
];

export const stepIndex = (s: Status) => {
  const order: Status[] = ['submitted', 'in_review', 'quoted', 'accepted', 'paid', 'issued', 'filed'];
  if (s === 'info_requested') return 1;
  if (s === 'filed') return order.length; // everything complete
  return order.indexOf(s);
};

export const money = (cents: number) => (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
export const fmtDate = (d: string | Date | null) => (d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/Los_Angeles' }) : '');
export const fmtDateTime = (d: string | Date | null) =>
  d ? new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/Los_Angeles' }) : '';
