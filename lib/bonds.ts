// Washington bond catalog. Each bond gets its own SEO page at /wa/<slug>.
export type Bond = {
  slug: string;
  name: string;
  short: string;
  cat: CategoryId;
  amount: string;
  obligee: string;
  aka: string[];
  who: string;
  cost?: string;
  faqs?: [string, string][];
  popular?: boolean;
  contract?: boolean;
  noCredit?: boolean;
};

export type CategoryId = 'contractor' | 'auto' | 'license' | 'tax' | 'municipal' | 'fiduciary' | 'contract';

export const categories: { id: CategoryId; name: string }[] = [
  { id: 'contractor', name: 'Contractor & construction' },
  { id: 'auto', name: 'Auto & transport' },
  { id: 'license', name: 'Professional & license' },
  { id: 'tax', name: 'Tax & regulatory' },
  { id: 'municipal', name: 'Municipal & labor' },
  { id: 'fiduciary', name: 'Fiduciary & financial' },
  { id: 'contract', name: 'Contract & project bonds' },
];

export const obligeeFinder = [
  { label: 'WA L&I / contractor registration', cats: ['contractor'] },
  { label: 'Dept. of Licensing (dealers, notaries, titles)', cats: ['auto', 'license'] },
  { label: 'A city or county', cats: ['municipal'] },
  { label: 'A project owner or GC (bid & performance)', cats: ['contract'] },
  { label: 'DFI or a tax agency (financial & tax)', cats: ['tax', 'fiduciary'] },
];

export const bonds: Bond[] = [
  {
    slug: 'contractor-license-bond', name: 'Contractor License Bond — General', short: 'General Contractor Bond',
    cat: 'contractor', amount: '$30,000', obligee: 'WA Dept. of Labor & Industries (L&I)', popular: true,
    aka: ['L&I bond', 'LNI bond', 'general contractor bond'],
    cost: 'Most Washington general contractors pay roughly $250–$600 per year for the $30,000 bond, depending mainly on personal credit.',
    who: 'Every general contractor registering or renewing with Washington L&I. Washington raised the required amount from $12,000 to $30,000 in July 2024. If the bond lapses, L&I suspends your registration until a new bond is filed.',
    faqs: [
      ['General or specialty — which am I?', 'General contractors can perform multiple trades and hire subcontractors ($30,000 bond). Specialty contractors work in a single trade like roofing, concrete, or painting ($15,000 bond). Not sure? Start the application and we will confirm it with you.'],
      ['Can I get bonded with bad credit?', 'Usually, yes. We quote multiple carriers, including programs built for challenged credit. The premium is higher, but approval is very often possible.'],
      ['What happens if my bond lapses?', 'L&I suspends your contractor registration until a new bond is filed, which means you cannot legally work. We send renewal reminders well ahead of time.'],
    ],
  },
  {
    slug: 'specialty-contractor-bond', name: 'Contractor License Bond — Specialty', short: 'Specialty Contractor Bond',
    cat: 'contractor', amount: '$15,000', obligee: 'WA Dept. of Labor & Industries (L&I)', popular: true,
    aka: ['specialty contractor bond', 'L&I specialty bond', 'subcontractor bond'],
    cost: 'Specialty contractors typically pay less than general contractors because the bond amount is half. Your rate depends mainly on personal credit.',
    who: 'Contractors registered with L&I in a single specialty such as roofing, painting, concrete, or flooring. The requirement rose from $6,000 to $15,000 in July 2024.',
    faqs: [
      ['Do I need a general or a specialty bond?', 'If you work in one trade, you are usually a specialty contractor. If you perform multiple trades or manage subcontractors, you need the $30,000 general bond.'],
      ['Can I get bonded with bad credit?', 'Usually, yes. We work with carriers that write challenged credit, at a higher premium.'],
    ],
  },
  { slug: 'electrical-contractor-bond', name: 'Electrical Contractor Bond', short: 'Electrical Contractor Bond', cat: 'contractor', amount: '$4,000', obligee: 'WA Dept. of Labor & Industries (L&I)', aka: ['electrician bond', 'L&I electrical bond'],
    who: 'Electrical contractors licensed through L&I. This bond is separate from the general or specialty contractor registration bond.' },
  { slug: 'plumbing-contractor-bond', name: 'Plumbing Contractor Bond', short: 'Plumbing Contractor Bond', cat: 'contractor', amount: 'Varies', obligee: 'WA L&I and/or your city', aka: ['plumber bond'],
    who: 'Plumbing contractors registering with L&I, and plumbers working in cities that require their own permit bond.' },
  { slug: 'telecommunications-contractor-bond', name: 'Telecommunications Contractor Bond', short: 'Telecom Contractor Bond', cat: 'contractor', amount: '$4,000', obligee: 'WA Dept. of Labor & Industries (L&I)', aka: ['low voltage bond', 'telecom bond'],
    who: 'Telecommunications and low-voltage contractors licensed through L&I.' },
  { slug: 'fire-sprinkler-contractor-bond', name: 'Fire Sprinkler Contractor Bond', short: 'Fire Sprinkler Contractor Bond', cat: 'contractor', amount: '$10,000', obligee: 'WA State Fire Marshal', aka: ['sprinkler bond', 'fire protection bond'],
    who: 'Fire protection sprinkler system contractors licensed in Washington.' },
  {
    slug: 'vehicle-dealer-bond', name: 'Vehicle Dealer Bond', short: 'Vehicle Dealer Bond', cat: 'auto', amount: '$30,000', obligee: 'WA Dept. of Licensing (DOL)', popular: true,
    aka: ['dealer bond', 'auto dealer bond', 'car dealer bond'],
    cost: 'Dealers with solid credit commonly pay a few hundred dollars per year. Rates rise with credit challenges, but approval is still possible through specialty programs.',
    who: 'New and used vehicle dealers licensed by the Washington Department of Licensing, including first-time applicants and renewals. Wholesale and other dealer classes have their own requirements; we match the right bond to your license type.',
    faqs: [
      ['Does this bond cover my whole dealership?', 'It covers the licensed dealer entity named on it. If you operate multiple licensed entities, each license generally needs its own bond.'],
      ['What is the bond actually for?', 'It protects your customers and the state. If a dealer violates licensing laws, such as title problems or unpaid fees, a claim can be made against the bond. It is not insurance for your inventory.'],
      ['I have credit issues. Can I still get licensed?', 'Very often, yes. Expect a higher rate rather than an automatic decline.'],
    ],
  },
  { slug: 'certificate-of-title-bond', name: 'Certificate of Title Bond', short: 'Lost Title Bond', cat: 'auto', amount: '1.5× vehicle value', obligee: 'WA Dept. of Licensing (DOL)', aka: ['lost title bond', 'bonded title'],
    who: 'Vehicle owners who cannot produce a clean title, for example when a title was lost or never transferred, and need DOL to issue one.' },
  { slug: 'freight-broker-bond', name: 'Freight Broker Bond (BMC-84)', short: 'Freight Broker Bond', cat: 'auto', amount: '$75,000', obligee: 'FMCSA (federal)', popular: true, aka: ['BMC-84', 'freight bond', 'trucking broker bond'],
    who: 'Freight brokers and freight forwarders who need operating authority from the FMCSA. The bond is filed electronically as form BMC-84.' },
  {
    slug: 'notary-bond', name: 'Notary Public Bond', short: 'Notary Bond', cat: 'license', amount: '$10,000', obligee: 'WA Dept. of Licensing (DOL)', popular: true, noCredit: true,
    aka: ['notary bond', 'DOL notary bond'],
    cost: 'Notary bonds are flat-priced, typically around $50 or less for the full 4-year term, with no credit check.',
    who: 'Anyone applying for or renewing a Washington notary commission. The bond must cover your full 4-year commission term, and the name on the bond must exactly match your commission application.',
    faqs: [
      ['Do I need a credit check?', 'No. Notary bonds are flat-rate with no underwriting for nearly all applicants.'],
      ['How long does the bond last?', 'It matches your 4-year commission. When you renew your commission you need a new bond, and we will remind you.'],
      ['Does the bond protect me?', 'No. It protects the public from errors or misconduct in your notarial acts. Errors & omissions insurance protects you, and we can quote it alongside your bond.'],
    ],
  },
  { slug: 'collection-agency-bond', name: 'Collection Agency Bond', short: 'Collection Agency Bond', cat: 'license', amount: '$5,000', obligee: 'WA Dept. of Licensing (DOL)', aka: ['debt collector bond'],
    who: 'Collection agencies licensed in Washington.' },
  { slug: 'mortgage-broker-bond', name: 'Mortgage Broker Bond', short: 'Mortgage Broker Bond', cat: 'license', amount: '$20,000+', obligee: 'WA Dept. of Financial Institutions (DFI)', aka: ['MLO bond', 'DFI mortgage bond'],
    who: 'Mortgage brokers licensed by DFI. The amount can scale with loan volume.' },
  { slug: 'money-transmitter-bond', name: 'Money Transmitter Bond', short: 'Money Transmitter Bond', cat: 'license', amount: 'Varies', obligee: 'WA Dept. of Financial Institutions (DFI)', aka: ['MSB bond', 'money services bond'],
    who: 'Money transmitters and currency exchangers licensed by DFI. The amount is based on transmission volume.' },
  { slug: 'fuel-tax-bond', name: 'Fuel Tax Bond', short: 'Fuel Tax Bond', cat: 'tax', amount: 'Varies', obligee: 'WA Dept. of Licensing (Fuel Tax)', aka: ['gas tax bond'],
    who: 'Fuel suppliers, distributors, and importers who must guarantee fuel tax payments.' },
  { slug: 'tobacco-tax-bond', name: 'Cigarette / Tobacco Tax Bond', short: 'Tobacco Tax Bond', cat: 'tax', amount: 'Varies', obligee: 'Washington State tax authorities', aka: ['cigarette bond', 'tobacco bond'],
    who: 'Cigarette and tobacco wholesalers and distributors who must guarantee excise tax payments.' },
  { slug: 'right-of-way-bond', name: 'City Business License / Right-of-Way Bond', short: 'Right-of-Way Bond', cat: 'municipal', amount: 'Varies', obligee: 'Your city or county', aka: ['ROW bond', 'city bond', 'street use bond'],
    who: 'Contractors and businesses doing work in public streets and sidewalks, or holding a city license that requires a bond. Seattle, Tacoma, Bellevue, and other cities each set their own amounts.' },
  { slug: 'farm-labor-contractor-bond', name: 'Farm Labor Contractor Bond', short: 'Farm Labor Contractor Bond', cat: 'municipal', amount: '$10,000', obligee: 'WA Dept. of Labor & Industries (L&I)', aka: ['FLC bond'],
    who: 'Farm labor contractors licensed by L&I.' },
  { slug: 'erisa-bond', name: 'ERISA Fidelity Bond', short: 'ERISA Bond', cat: 'fiduciary', amount: '10% of plan assets', obligee: 'U.S. Dept. of Labor', aka: ['401k bond', 'pension bond', 'fidelity bond'],
    who: 'Employers and plan officials who handle funds of a 401(k), pension, or other ERISA-covered benefit plan.' },
  { slug: 'utility-deposit-bond', name: 'Utility Deposit Bond', short: 'Utility Deposit Bond', cat: 'fiduciary', amount: 'Varies', obligee: 'Your utility provider', aka: ['utility bond'],
    who: 'Businesses that would rather post a bond than tie up cash in a utility deposit.' },
  { slug: 'bid-bond', name: 'Bid Bond', short: 'Bid Bond', cat: 'contract', amount: '5–10% of bid', obligee: 'Project owner', aka: ['bidding bond'], contract: true,
    who: 'Contractors bidding on public and many private projects. It guarantees you will sign the contract and provide performance and payment bonds if you win.' },
  { slug: 'performance-bond', name: 'Performance Bond', short: 'Performance Bond', cat: 'contract', amount: '100% of contract', obligee: 'Project owner', aka: ['perf bond'], contract: true,
    who: 'Contractors awarded a project that requires a guarantee the work will be completed according to the contract.' },
  { slug: 'payment-bond', name: 'Payment Bond', short: 'Payment Bond', cat: 'contract', amount: '100% of contract', obligee: 'Project owner', aka: ['labor & material bond'], contract: true,
    who: 'Contractors who must guarantee that subcontractors and suppliers on a project will be paid.' },
  { slug: 'performance-and-payment-bond', name: 'Performance & Payment Combo', short: 'Performance & Payment Bond', cat: 'contract', amount: '100% of contract', obligee: 'Project owner', popular: true, aka: ['P&P bond', 'combo bond'], contract: true,
    who: 'Contractors on public works and larger private projects, where the owner requires both performance and payment guarantees.' },
  { slug: 'maintenance-bond', name: 'Maintenance / Warranty Bond', short: 'Maintenance Bond', cat: 'contract', amount: 'Varies', obligee: 'Project owner', aka: ['warranty bond'], contract: true,
    who: 'Contractors who must guarantee their workmanship for a warranty period after a project is completed.' },
  { slug: 'subdivision-bond', name: 'Subdivision / Site Improvement Bond', short: 'Subdivision Bond', cat: 'contract', amount: 'Varies', obligee: 'Your city or county', aka: ['site improvement bond', 'developer bond'], contract: true,
    who: 'Developers who must guarantee that roads, utilities, and other site improvements will be completed.' },
  { slug: 'supply-bond', name: 'Supply Bond', short: 'Supply Bond', cat: 'contract', amount: 'Varies', obligee: 'Project owner / purchaser', aka: ['material supply bond'], contract: true,
    who: 'Suppliers who must guarantee delivery of materials under a supply contract.' },
];

export const bondBySlug = (slug: string) => bonds.find((b) => b.slug === slug);
