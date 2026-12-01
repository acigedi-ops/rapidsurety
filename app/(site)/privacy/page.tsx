import type { Metadata } from 'next';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'Privacy Policy', description: 'How Rapid Surety collects, uses, and protects your information.', alternates: { canonical: '/privacy' } };

export default function Privacy() {
  return (
    <>
      <div className="page-head"><div className="wrap"><h1>Privacy policy</h1><p>Last updated December 1, 2026</p></div></div>
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="wrap prose">
          <p>{site.legalName}, doing business as Rapid Surety (&quot;we&quot;), is a surety bond agency. This policy explains what information we collect when you use this website or apply for a bond, and how we use and protect it.</p>
          <h2>What we collect</h2>
          <ul>
            <li><strong>Contact details:</strong> name, business name, email, phone, and addresses.</li>
            <li><strong>Application details:</strong> business information, owner information, license and bond details.</li>
            <li><strong>Sensitive information:</strong> Social Security numbers and dates of birth, when a surety carrier needs them to underwrite your bond (for example, to check credit).</li>
            <li><strong>Usage data:</strong> basic technical information such as browser type and pages visited.</li>
          </ul>
          <h2>How we use it</h2>
          <p>We use your information to quote, issue, file, renew, and service your bond; to contact you about your application by email and text message; and to meet legal and regulatory requirements. We share application information only with the surety carriers we submit your bond to, the agency that requires the bond (the obligee), the partner agency that referred you (if any), and service providers that help us run our business (such as payment, e-signature, email, and text message providers). We do not sell your personal information.</p>
          <h2>Text messages</h2>
          <p>If you give us a mobile number, we will text you about your application, quote, bond, and renewals. Message and data rates may apply. Reply STOP to opt out at any time, or HELP for help.</p>
          <h2>How we protect it</h2>
          <p>Social Security numbers and dates of birth are encrypted when stored, access is limited to licensed staff working on your application, and access is logged. All pages are served over encrypted connections.</p>
          <h2>How long we keep it</h2>
          <p>We keep bond and application records for as long as your bond is active and afterward for as long as insurance record-keeping rules require.</p>
          <h2>Your choices</h2>
          <p>You can ask to see, correct, or delete your information, subject to record-keeping requirements, by emailing <a href={`mailto:${site.email}`}>{site.email}</a> or calling {site.phone}.</p>
          <h2>Contact</h2>
          <p>{site.legalName} dba Rapid Surety, {site.city}, {site.region}. {site.email} · {site.phone}</p>
        </div>
      </section>
    </>
  );
}
