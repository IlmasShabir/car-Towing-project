import { Helmet } from 'react-helmet-async';
import Navbar from '../components/Navbar';
import PageHeader from '../components/PageHeader';
import Footer from '../components/Footer';
import './Legal.css';

const BUSINESS = 'Usama Car Towing';
const PHONE = '+971 58 672 9393';
const EMAIL = 'sbcarstowing@gmail.com';

const Privacy = () => (
  <>
    <Helmet>
      <title>Privacy Policy | Usama Car Towing</title>
      <meta
        name="description"
        content="How Usama Car Towing handles personal data submitted through this website, including contact details, booking requests, reviews and analytics."
      />
      <link rel="canonical" href="https://cartowingservicedubai.com/privacy" />
    </Helmet>

    <Navbar />
    <PageHeader title="PRIVACY POLICY" crumb="Privacy Policy" />

    <section className="legal-section">
      <div className="legal-inner">
        <p className="legal-meta">Last updated: 20 December 2026</p>

        <h2>Who we are</h2>
        <p>
          {BUSINESS} provides towing and roadside assistance in Dubai, United
          Arab Emirates. In this policy, &quot;we&quot;, &quot;us&quot; and
          &quot;our&quot; refer to {BUSINESS}.
        </p>
        <ul>
          <li>Phone: <a href={`tel:${PHONE.replace(/\s/g, '')}`}>{PHONE}</a></li>
          <li>Email: <a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
        </ul>

        <h2>Personal data we collect</h2>
        <ul>
          <li>
            Details you enter in our booking and contact forms, such as your
            name, phone number, email address, pickup location, vehicle type,
            requested service and message.
          </li>
          <li>
            Review details if you submit a review: your name, area, rating and
            review text.
          </li>
          <li>Messages you send us by WhatsApp, phone or email.</li>
          <li>
            Technical data such as IP address, browser and device type, pages
            visited and time of visit.
          </li>
        </ul>

        <h2>How we use personal data</h2>
        <ul>
          <li>To respond to your enquiry or service request.</li>
          <li>To discuss availability, pricing and suitable assistance.</li>
          <li>To arrange and coordinate the service you request.</li>
          <li>To publish reviews you submit, after we have checked them.</li>
          <li>To run, secure and improve this website and prevent misuse.</li>
          <li>To measure website traffic and the results of our advertising.</li>
          <li>To meet legal obligations.</li>
        </ul>

        <h2>WhatsApp</h2>
        <p>
          When you submit a booking or contact form, the details are also opened
          in WhatsApp so you can send them to us. Messages sent through WhatsApp
          are handled by WhatsApp under its own terms and privacy policy.
        </p>

        <h2>Cookies, analytics and advertising</h2>
        <p>
          This website uses Google Analytics and Google Ads. These services may
          set cookies or use similar technologies to measure visits, understand
          how the website is used and measure the results of our ads. Google
          processes this data under its own terms and privacy policy.
        </p>
        <p>
          You can block or delete cookies in your browser settings, and you can
          manage ad personalisation in your{' '}
          <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
            Google ad settings
          </a>
          .
        </p>

        <h2>Sharing personal data</h2>
        <p>
          We do not sell personal data. We share it only with service providers
          that help us run this website and our business, such as our website
          hosting provider, email provider, WhatsApp and Google, or where the law
          requires it. Some of these providers may store or process data outside
          the United Arab Emirates.
        </p>

        <h2>How long we keep data</h2>
        <p>
          We keep personal data only for as long as we need it for the purposes
          in this policy or to meet legal requirements. You can ask us to delete
          your details at any time.
        </p>

        <h2>Security</h2>
        <p>
          We use reasonable measures to protect personal data. No method of
          transmission or storage is completely secure, so we cannot promise
          absolute security.
        </p>

        <h2>Your choices and rights</h2>
        <p>
          You can ask us to show, correct or delete the personal data we hold
          about you, or ask us to stop using it, by contacting us at{' '}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
        </p>

        <h2>Children</h2>
        <p>
          This website is not intended for children. If you believe a child has
          sent us personal data, contact us and we will delete it.
        </p>

        <h2>Changes to this policy</h2>
        <p>
          We may update this policy. The latest version will always be on this
          page with its date.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about this policy can be sent to{' '}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or by phone on{' '}
          <a href={`tel:${PHONE.replace(/\s/g, '')}`}>{PHONE}</a>.
        </p>
      </div>
    </section>

    <Footer />
  </>
);

export default Privacy;
