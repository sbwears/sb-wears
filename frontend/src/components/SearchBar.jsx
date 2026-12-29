import React, { useEffect, useState } from "react";

const BRAND = "SB WEARS";
// Typed one after another in the search bar.
const WORDS = [
  BRAND,
  "Kurthis",
  "Salwars",
  "Kids Wears",
  "Birthday Wears",
  "Accessories",
  "Bags",
  "Footwears",
];
const TYPE_MS = 130;
const ERASE_MS = 60;
const PAUSE_MS = 1400;

// Types each word letter by letter, pauses, erases it and moves to the next.
function TypingWords() {
  const [{ index, length, isErasing }, setTyped] = useState({
    index: 0,
    length: 0,
    isErasing: false,
  });
  const word = WORDS[index];
  const [reduceMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    if (reduceMotion) return undefined;
    let next;
    let delay = TYPE_MS;
    if (isErasing && length === 0) {
      next = { index: (index + 1) % WORDS.length, length: 0, isErasing: false };
    } else if (isErasing) {
      next = { index, length: length - 1, isErasing };
      delay = ERASE_MS;
    } else if (length === word.length) {
      next = { index, length, isErasing: true };
      delay = PAUSE_MS;
    } else {
      next = { index, length: length + 1, isErasing };
    }
    const timer = setTimeout(() => setTyped(next), delay);
    return () => clearTimeout(timer);
  }, [index, length, isErasing, word, reduceMotion]);

  return (
    <span
      aria-hidden="true"
      className="absolute inset-y-0 flex items-center font-serif text-sm text-black pointer-events-none left-4 right-2 overflow-hidden whitespace-nowrap"
    >
      {reduceMotion ? BRAND : word.slice(0, length)}
      {!reduceMotion && <span className="w-px h-4 ml-0.5 bg-black animate-pulse" />}
    </span>
  );
}

// Rounded search field for the phone navbar. Shows the brand and what we sell
// being typed until it is tapped, then the brand becomes a faint placeholder.
export default function SearchBar({ value, onChange, onSubmit, className = "" }) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <form
      role="search"
      className={`relative min-w-0 ${className}`}
      onSubmit={(event) => {
        onSubmit(event);
        event.currentTarget.querySelector("input").blur();
      }}
    >
      <input
        type="search"
        enterKeyHint="search"
        aria-label="Search products"
        className="w-full h-10 px-4 text-base bg-white border border-gray-300 rounded-full appearance-none placeholder:text-sm placeholder:font-serif placeholder:text-gray-400/70 focus:outline-none focus:border-gray-500"
        value={value}
        placeholder={isFocused ? BRAND : ""}
        onChange={(event) => onChange(event.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
      />
      {!isFocused && !value && <TypingWords />}
    </form>
  );
}
