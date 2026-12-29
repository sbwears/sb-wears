import React, { useEffect } from "react";

// Keep this in step with what the shop really collects. Change the date below
// whenever the text changes.
const LAST_UPDATED = "29 December 2026";
const EMAIL = "care@sbwears.in";

const Section = ({ title, children }) => (
  <section className="mt-8">
    <h2 className="font-serif text-xl text-gray-900">{title}</h2>
    <div className="mt-3 space-y-3">{children}</div>
  </section>
);

const List = ({ children }) => <ul className="pl-5 space-y-2 list-disc">{children}</ul>;

const EmailLink = () => (
  <a href={`mailto:${EMAIL}`} className="underline text-darkblush">{EMAIL}</a>
);

export default function PrivacyPolicy() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Privacy Policy | SB Wears";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <main className="max-w-3xl px-5 py-10 mx-auto text-sm leading-relaxed text-gray-700 sm:py-14">
      <h1 className="font-serif text-3xl text-gray-900">Privacy Policy</h1>
      <p className="mt-2 text-xs text-gray-500">Last updated: {LAST_UPDATED}</p>
      <p className="mt-6">
        This policy explains what information SB Wears ("we", "us") collects when you use
        sbwears.com, why we need it and the choices you have.
      </p>

      <Section title="Information we collect">
        <List>
          <li><strong>Account:</strong> your mobile number, or your Google account details if you continue with Google.</li>
          <li><strong>Profile:</strong> your name, email address, date of birth, gender and shipping address, if you add them.</li>
          <li><strong>Orders:</strong> the products you buy, your delivery name, phone number and address, and the payment amount, reference and status.</li>
          <li><strong>Shopping activity:</strong> the products in your cart and wishlist.</li>
          <li><strong>Messages:</strong> the name, email address, phone number and message you send through our contact form.</li>
          <li><strong>Technical information:</strong> details your browser sends to any website, such as your IP address, which we use to keep the site secure and prevent spam.</li>
        </List>
      </Section>

      <Section title="Signing in with Google">
        <p>
          If you choose "Continue with Google", Google shares your name, email address and a
          unique account ID with us. We use them only to create your account and log you in.
          We never see your Google password, and we cannot read your Gmail, contacts or files.
        </p>
        <p>
          We do not sell information received from Google or use it for advertising. You can
          remove our access at any time in your{" "}
          <a
            href="https://myaccount.google.com/connections"
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-darkblush"
          >
            Google Account settings
          </a>
          .
        </p>
      </Section>

      <Section title="How we use your information">
        <List>
          <li>To create your account and log you in.</li>
          <li>To take payment for your orders, deliver them and handle exchanges.</li>
          <li>To save your cart and wishlist.</li>
          <li>To answer your questions and contact you about your orders.</li>
          <li>To protect the site from misuse and meet our legal obligations.</li>
        </List>
      </Section>

      <Section title="Payments">
        <p>
          Payments are handled by PhonePe on its own secure page. We do not receive or store
          your card number, UPI PIN or bank login.
        </p>
      </Section>

      <Section title="Who we share it with">
        <p>We do not sell your personal information. We share only what is needed with:</p>
        <List>
          <li>PhonePe, to process payments.</li>
          <li>Delivery partners, to bring your order to you.</li>
          <li>Google, if you sign in with it.</li>
          <li>The companies that host our website and database (Vercel and Supabase).</li>
          <li>Authorities, when the law requires it.</li>
        </List>
        <p>Some of these companies may process information outside India.</p>
      </Section>

      <Section title="Information kept in your browser">
        <p>
          We use your browser's storage to keep you logged in and to remember your wishlist
          and recently viewed products. Logging out clears your login and recently viewed
          products. Some fonts and images, and the Google sign-in button, load from other
          companies' servers, which receive your IP address when they do.
        </p>
      </Section>

      <Section title="How long we keep it">
        <p>
          We keep your account information while your account is open. We keep order and
          payment records for as long as tax and other laws require. Other information is
          deleted when we no longer need it.
        </p>
      </Section>

      <Section title="Your choices and rights">
        <p>
          You can view and edit your details in My Account. You can also ask us for a copy of
          your information, or ask us to correct or delete it, or to stop using it, by writing
          to <EmailLink />. We may need to keep some order records where the law requires it.
          If you are not happy with our answer, you may complain to the Data Protection Board
          of India.
        </p>
      </Section>

      <Section title="Children">
        <p>
          Our shop is for adults. If you are under 18, please ask a parent or guardian to
          order for you.
        </p>
      </Section>

      <Section title="Changes to this policy">
        <p>If we change this policy, we will update this page and the date at the top.</p>
      </Section>

      <Section title="Contact us">
        <p>
          For privacy questions or complaints, email <EmailLink /> or call{" "}
          <a href="tel:+919899990772" className="underline text-darkblush">+91 98999 90772</a>,
          Monday to Saturday, 10 am to 6 pm.
        </p>
      </Section>
    </main>
  );
}
