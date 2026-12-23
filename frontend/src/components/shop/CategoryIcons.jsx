import React from "react";

// Thin outline icons for the category chips (24×24, drawn with the current colour).
const Svg = ({ children, className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.3}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    {children}
  </svg>
);

export const AllIcon = (props) => (
  <Svg {...props}>
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.8" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8" />
  </Svg>
);

export const KurtaIcon = (props) => (
  <Svg {...props}>
    <path d="M9.5 2.5h5l4.5 2.5 1.5 6-2.5.8-1.5-4V21.5H7.5V7.8L6 11.8l-2.5-.8L5 5z" />
    <path d="M10.5 2.5L12 6l1.5-3.5M12 6v3.5" />
  </Svg>
);

export const SalwarIcon = (props) => (
  <Svg {...props}>
    <path d="M9.5 2.5h5l3.5 2-1 4.5-1.8-.6V14H8.8V8.4L7 9 6 4.5z" />
    <path d="M10.5 2.5L12 5l1.5-2.5" />
    <path d="M9.2 14l-1 7.5h3l.8-5 .8 5h3l-1-7.5" />
  </Svg>
);

export const WesternIcon = (props) => (
  <Svg {...props}>
    <path d="M9.5 2.5v3.2c0 .9-1.2 1.8-1.2 3.3l1.2 2-4 10.5h13l-4-10.5 1.2-2c0-1.5-1.2-2.4-1.2-3.3V2.5" />
    <path d="M9.5 11h5" />
  </Svg>
);

export const TraditionalIcon = (props) => (
  <Svg {...props}>
    <path d="M9 2.5L12 4l3-1.5 4.5 2.5 1 7-2.3.6-1.2-4.5V21.5H7V8.1L5.8 12.6 3.5 12l1-7z" />
    <path d="M12 4v17.5M12 9l2.5-1.5M12 13l2.5-1.5M12 17l2.5-1.5" />
  </Svg>
);

export const PartyDressIcon = (props) => (
  <Svg {...props}>
    <path d="M9.5 2.5l-.7 4 1.2 3L4 19c3 2.7 13 2.7 16 0l-6-9.5 1.2-3-.7-4" />
    <path d="M10 9.5h4M9.5 2.5c1 1.3 4 1.3 5 0" />
  </Svg>
);

export const FootwearIcon = (props) => (
  <Svg {...props}>
    <path d="M3 13.5c2.5.3 4.5.3 6.5-1.5l2.5 2c2 1.5 5 2 8.5 2v2.5H9.5L5 16.7H3z" />
    <path d="M5 16.7v4M8 12.5l2.5 4.5M11 14.5l1.5-2" />
  </Svg>
);

export const BagIcon = (props) => (
  <Svg {...props}>
    <path d="M5 8.5h14l-1.2 12H6.2z" />
    <path d="M9 8.5V7a3 3 0 016 0v1.5" />
  </Svg>
);

export const JewelleryIcon = (props) => (
  <Svg {...props}>
    <path d="M5 4c0 6 3.5 9.5 7 9.5S19 10 19 4" />
    <path d="M12 13.5l-2.5 3.2L12 20.5l2.5-3.8z" />
  </Svg>
);

export const CoordIcon = (props) => (
  <Svg {...props}>
    <path d="M9.5 2.5h5l3.5 2.2-1.2 3.3-1.8-.7V11H9V7.3l-1.8.7L6 4.7z" />
    <path d="M10.5 2.5L12 4.5l1.5-2" />
    <path d="M8.8 13h6.4l.8 8.5h-3L12 16l-1 5.5H8z" />
  </Svg>
);

export const DressIcon = WesternIcon;
