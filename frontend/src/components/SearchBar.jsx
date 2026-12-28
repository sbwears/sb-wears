import React, { useEffect, useState } from "react";

const BRAND = "SB WEARS";
const TYPE_MS = 160;
const PAUSE_MS = 1800;

// Types the brand name letter by letter, pauses, then starts again.
function TypingBrand() {
  const [length, setLength] = useState(0);
  const [reduceMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    if (reduceMotion) return undefined;
    const isDone = length === BRAND.length;
    const timer = setTimeout(
      () => setLength(isDone ? 0 : length + 1),
      isDone ? PAUSE_MS : TYPE_MS
    );
    return () => clearTimeout(timer);
  }, [length, reduceMotion]);

  return (
    <span
      aria-hidden="true"
      className="absolute inset-y-0 flex items-center font-serif text-sm text-black pointer-events-none left-4 whitespace-nowrap"
    >
      {reduceMotion ? BRAND : BRAND.slice(0, length)}
      {!reduceMotion && <span className="w-px h-4 ml-0.5 bg-black animate-pulse" />}
    </span>
  );
}

// Rounded search field for the phone navbar. Shows the brand being typed until
// it is tapped, then the brand becomes a faint placeholder.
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
      {!isFocused && !value && <TypingBrand />}
    </form>
  );
}
