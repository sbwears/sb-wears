import React, { useEffect } from "react";

export const SHOP_EMAIL = "care@sbwears.in";

// Shared layout for the legal pages (privacy policy, terms and conditions).
export default function PolicyPage({ title, lastUpdated, children }) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${title} | SB Wears`;
    return () => {
      document.title = previousTitle;
    };
  }, [title]);

  return (
    <main className="max-w-3xl px-5 py-10 mx-auto text-sm leading-relaxed text-gray-700 sm:py-14">
      <h1 className="font-serif text-3xl text-gray-900">{title}</h1>
      <p className="mt-2 text-xs text-gray-500">Last updated: {lastUpdated}</p>
      {children}
    </main>
  );
}

export const Section = ({ title, children }) => (
  <section className="mt-8">
    <h2 className="font-serif text-xl text-gray-900">{title}</h2>
    <div className="mt-3 space-y-3">{children}</div>
  </section>
);

export const List = ({ children }) => (
  <ul className="pl-5 space-y-2 list-disc">{children}</ul>
);

export const EmailLink = () => (
  <a href={`mailto:${SHOP_EMAIL}`} className="underline text-darkblush">{SHOP_EMAIL}</a>
);

export const PhoneLink = () => (
  <a href="tel:+919899990772" className="underline text-darkblush">+91 98999 90772</a>
);
