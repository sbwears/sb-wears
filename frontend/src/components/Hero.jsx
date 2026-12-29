import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const SLIDE_MS = 4000;

// The two models and the words change together. `heading` is its two lines. Pictures are in frontend/public/hero/: cut-outs
// with a transparent background, about 720px tall, cropped at the thighs.
// To add a look (e.g. kids wear), add its pictures there and a line here.
const LOOKS = [
  {
    heading: ["The Modern", "Muse"],
    tagline: "Confident. Contemporary. Chic.",
    left: { image: "/hero/pink-coord.webp", alt: "Woman in a rose pink co-ord set" },
    right: { image: "/hero/cream-shirt.webp", alt: "Woman in a cream shirt and brown trousers" },
  },
  {
    heading: ["Wear Your", "Vibe"],
    tagline: "Fashion that feels like you.",
    left: { image: "/hero/orange-salwar.webp", alt: "Woman in an orange salwar with dupatta" },
    right: { image: "/hero/purple-kurta.webp", alt: "Woman in a purple striped kurthi" },
  },
  {
    heading: ["Style", "In Sync"],
    tagline: "From statement pieces to perfect pairs.",
    left: { image: "/hero/striped-coord.webp", alt: "Woman in a grey striped co-ord" },
    right: { image: "/hero/palm-dress.webp", alt: "Woman in a palm print dress" },
  },
  {
    heading: ["Everyday", "Elegance"],
    tagline: "Timeless looks. Modern expressions.",
    left: { image: "/hero/brown-dress.webp", alt: "Woman in a brown casual dress" },
    right: { image: "/hero/mustard-kurta.webp", alt: "Woman in a mustard embroidered kurthi" },
  },
];

const Sparkle = ({ className }) => (
  <svg
    viewBox="0 0 100 100"
    aria-hidden="true"
    className={`absolute text-white fill-current motion-safe:animate-twinkle ${className}`}
  >
    <path d="M50 0C52 38 62 48 100 50 62 52 52 62 50 100 48 62 38 52 0 50 38 48 48 38 50 0Z" />
  </svg>
);

const LEAF = "M0 0C9 -13 26 -17 42 -9 28 5 12 7 0 0ZM0 0C14 -4 26 -7 42 -9";
const LEAVES = [
  // x, y, angle, size
  [22, 150, -75, 0.9], [38, 128, 15, 1], [52, 104, -80, 1], [66, 86, 10, 1.05],
  [82, 64, -85, 0.95], [98, 48, 5, 1], [112, 32, -60, 0.9], [124, 20, -20, 1],
];

// Line-drawn branch with leaves.
const Branch = ({ className }) => (
  <svg
    viewBox="0 0 175 200"
    aria-hidden="true"
    className={`absolute overflow-visible fill-none stroke-[#5a2a1c] ${className}`}
    strokeWidth="1.3"
    strokeLinecap="round"
  >
    <path d="M0 190C30 140 70 80 124 20" />
    {LEAVES.map(([x, y, angle, size]) => (
      <path key={`${x}-${y}`} d={LEAF} transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`} />
    ))}
  </svg>
);

// An arch with one model in it; the models fade from one to the next.
const ModelArch = ({ side, active, showAll, className, children }) => (
  <div className={`absolute inset-y-0 w-[28%] md:w-[22%] ${className}`}>
    <div className="absolute inset-x-0 bottom-0 bg-[#e9b9b1]/60 rounded-t-full top-[18%] md:top-[14%]" />
    {LOOKS.map((look, index) => {
      const { image, alt } = look[side];
      const isActive = index === active;
      // The other looks download after the page has loaded.
      if (index !== 0 && !showAll) return null;
      return (
        <img
          key={image}
          src={image}
          alt={isActive ? alt : ""}
          aria-hidden={!isActive}
          className={`absolute bottom-0 h-[86%] md:h-[94%] w-auto max-w-none left-1/2 -translate-x-1/2 transition-[opacity,transform] duration-1000 motion-reduce:transition-none ${
            side === "right" ? "delay-200" : ""
          } ${isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[4%]"}`}
        />
      );
    })}
    {children}
  </div>
);

export default function Hero() {
  const [active, setActive] = useState(0);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowAll(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  // Restarts whenever the look changes, so a tapped dot stays its full time.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = setTimeout(() => setActive((active + 1) % LOOKS.length), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [active]);

  const showLook = (index) => {
    setShowAll(true);
    setActive(index);
  };

  return (
    <section
      aria-label="New arrivals"
      className="relative w-full overflow-hidden h-[58vw] md:h-[33.6vw] bg-gradient-to-r from-[#f5cfc8] via-[#f8d8d1] to-[#f5cfc8] text-[#451104]"
    >
      <Branch className="-left-[2%] -top-[4%] w-[15%] origin-bottom-left motion-safe:animate-sway" />
      <Branch className="-right-[4%] bottom-[14%] w-[13%] -scale-x-100" />

      <ModelArch side="left" active={active} showAll={showAll} className="left-[2%] md:left-[7.3%]">
        <svg
          viewBox="0 0 400 255"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute bottom-0 -left-[33%] w-[84%] h-[35%]"
        >
          <path fill="#e8aca6" d="M0 0C70 -4 105 40 140 80 180 128 240 150 300 178 345 200 370 230 400 255H0Z" />
          <path fill="#c4857b" d="M0 103C70 100 100 150 150 175 200 196 260 190 320 255H0Z" />
        </svg>
      </ModelArch>
      <ModelArch side="right" active={active} showAll={showAll} className="right-[2%] md:right-[7.5%]" />

      <div className="absolute inset-y-0 flex flex-col items-center justify-center text-center left-[30%] right-[30%]">
        <h1 className="sr-only">SB Wears</h1>
        {/* All the words share one grid cell, so the button never moves. */}
        <div className="grid w-full">
          {LOOKS.map(({ heading, tagline }, index) => (
            <div
              key={tagline}
              aria-hidden={index !== active}
              className={`[grid-area:1/1] transition-opacity duration-700 motion-reduce:transition-none ${
                index === active ? "opacity-100 delay-200" : "opacity-0"
              }`}
            >
              <h2 className="font-display font-extrabold uppercase whitespace-nowrap leading-[1.1] text-[5.5vw] md:text-[5.4vw]">
                {heading[0]}
                <br />
                {heading[1]}
              </h2>
              <p className="flex items-center justify-center gap-[0.8vw] mt-[1.5vw] md:mt-[1.2vw] font-medium leading-snug text-[2.8vw] md:text-[1.6vw] md:whitespace-nowrap">
                <span className="hidden w-[2vw] h-px bg-current md:block" />
                {tagline}
                <span className="hidden w-[2vw] h-px bg-current md:block" />
              </p>
            </div>
          ))}
        </div>
        <Link
          to="/productsList"
          className="px-4 py-2 mt-[3vw] md:mt-[2.2vw] md:px-[1.8vw] md:py-[0.8vw] text-[11px] md:text-[max(12px,1.5vw)] leading-none font-semibold text-white bg-[#451104] rounded-full transition-colors hover:bg-[#6b2412]"
        >
          SHOP NOW
        </Link>
      </div>

      <Sparkle className="w-[4%] left-[66%] top-[8%]" />
      <Sparkle className="w-[1.2%] left-[65%] top-[9%] [animation-delay:0.8s]" />
      <Sparkle className="w-[4.4%] left-[31.5%] bottom-[8%] [animation-delay:1.2s]" />
      <Sparkle className="w-[1.6%] left-[35%] bottom-[20%] [animation-delay:0.4s]" />

      <div className="absolute flex -translate-x-1/2 left-1/2 bottom-[2%] md:left-auto md:translate-x-0 md:right-[2%] md:bottom-[5%]">
        {LOOKS.map((look, index) => (
          <button
            key={look.left.image}
            type="button"
            aria-label={`Show look ${index + 1}`}
            aria-current={index === active}
            onClick={() => showLook(index)}
            className="p-1.5"
          >
            <span
              className={`block w-2 h-2 md:w-3 md:h-3 border border-[#451104] rounded-full transition-colors ${
                index === active ? "bg-[#451104]" : ""
              }`}
            />
          </button>
        ))}
      </div>
    </section>
  );
}
