import { useEffect } from "react";
import { Link } from "react-router-dom";
import logo from "../components/Assets/logo.png";

// Shown on every storefront page while the shop is closed (see siteMode.js).
export default function ComingSoon() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "SB Wears | Coming Soon";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <main className="flex flex-col items-center justify-center min-h-screen px-6 text-center bg-blush text-darkblush">
      <img src={logo} alt="SB Wears" className="w-auto h-24 mb-10 sm:h-28" />
      <p className="text-xs uppercase tracking-widestCustom">Something beautiful is on its way</p>
      <h1 className="mt-4 font-serif text-5xl sm:text-6xl">Coming Soon</h1>
      <p className="max-w-md mt-6 text-sm leading-relaxed">
        We are getting our new collection ready. Our store opens shortly.
      </p>
      <p className="mt-10 text-xs">
        <a href="tel:+919899990772" className="hover:underline">+91 98999 90772</a>
        <span className="mx-2">|</span>
        <a href="mailto:care@sbwears.in" className="hover:underline">care@sbwears.in</a>
      </p>
      <p className="mt-4 text-xs">
        <Link to="/terms" className="hover:underline">Terms and Conditions</Link>
        <span className="mx-2">|</span>
        <Link to="/privacy" className="hover:underline">Privacy Policy</Link>
      </p>
    </main>
  );
}
