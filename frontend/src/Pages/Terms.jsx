import React from "react";
import { Link } from "react-router-dom";
import PolicyPage, { EmailLink, List, PhoneLink, Section } from "../components/PolicyPage";

// Change this date whenever the text changes.
const LAST_UPDATED = "29 December 2026";

export default function Terms() {
  return (
    <PolicyPage title="Terms and Conditions" lastUpdated={LAST_UPDATED}>
      <p className="mt-6">
        These terms apply when you use sbwears.com or buy from SB Wears ("we", "us"). By
        creating an account or placing an order, you agree to them.
      </p>

      <Section title="Your account">
        <List>
          <li>You must be 18 or older to order. If you are younger, ask a parent or guardian to order for you.</li>
          <li>Give us correct details and keep them up to date, especially your delivery address and phone number.</li>
          <li>Do not share your login codes with anyone. Tell us straight away if you think someone else has used your account.</li>
        </List>
      </Section>

      <Section title="Products and prices">
        <List>
          <li>We try to show colours and details accurately, but they can look slightly different on your screen.</li>
          <li>Prices are in Indian rupees and include all taxes.</li>
          <li>Prices and stock can change at any time. The price shown at checkout is the one you pay.</li>
        </List>
      </Section>

      <Section title="Orders and payment">
        <List>
          <li>You pay online through PhonePe. Your order is placed once the payment is confirmed.</li>
          <li>If we cannot supply something you have paid for, we will contact you and refund the amount paid for it.</li>
        </List>
      </Section>

      <Section title="Delivery">
        <p>
          We deliver to the address you give at checkout. Delivery times are estimates and can
          be affected by things outside our control.
        </p>
      </Section>

      <Section title="Exchanges and returns">
        <List>
          <li>You can ask for an exchange within 7 days of delivery, for the same size or a different size, if it is available.</li>
          <li>Items cannot be returned for a refund, unless they arrive damaged, faulty or different from what you ordered.</li>
          <li>If there is a problem with your item, contact us as soon as you can, with photos if possible.</li>
        </List>
        <p>Nothing here takes away your rights under Indian consumer law.</p>
      </Section>

      <Section title="Using our website">
        <List>
          <li>Do not misuse the site, try to break into it, or use it for anything unlawful.</li>
          <li>The SB Wears name, logo, photos and text belong to us or our partners. Please do not copy them without permission.</li>
          <li>We may close accounts that are used for fraud or misuse.</li>
        </List>
      </Section>

      <Section title="Privacy">
        <p>
          Our <Link to="/privacy" className="underline text-darkblush">Privacy Policy</Link>{" "}
          explains how we handle your information.
        </p>
      </Section>

      <Section title="Governing law">
        <p>These terms are governed by the laws of India.</p>
      </Section>

      <Section title="Changes to these terms">
        <p>
          If we change these terms, we will update this page and the date at the top. The
          terms in place when you order apply to that order.
        </p>
      </Section>

      <Section title="Contact us">
        <p>
          Email <EmailLink /> or call <PhoneLink />, Monday to Saturday, 10 am to 6 pm.
        </p>
      </Section>
    </PolicyPage>
  );
}
