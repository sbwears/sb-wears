import React from "react";
import ShopProductCard, { CARD_FRAME, CARD_IMAGE } from "./ShopProductCard";

const PER_ROW = 4;
const GRID = "grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-4";

// Products four to a row from tablet width up, two on phones. With `fillRow`, a row that
// isn't full (or an empty list) is topped up with plain pink tiles so it
// always shows four.
// `previewImages` are shown, in order, on those tiles.
export default function ProductGrid({ products, fillRow = false, previewImages = [] }) {
  const fillers = !fillRow
    ? 0
    : products.length === 0
      ? PER_ROW
      : (PER_ROW - (products.length % PER_ROW)) % PER_ROW;

  return (
    <div className={GRID}>
      {products.map((product) => (
        <ShopProductCard key={product._id} product={product} />
      ))}
      {Array.from({ length: fillers }, (_, index) => (
        <PlaceholderCard key={`placeholder-${index}`} image={previewImages[index]} />
      ))}
    </div>
  );
}

function PlaceholderCard({ image }) {
  return (
    <div className={CARD_FRAME} aria-hidden="true">
      <div className={`bg-gradient-to-br from-pink-50 to-pink-200 ${CARD_IMAGE}`}>
        {image && (
          <img
            src={image}
            alt=""
            loading="lazy"
            className="absolute inset-0 object-cover object-top w-full h-full"
          />
        )}
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 4 }) {
  return (
    <div className={GRID}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={`animate-pulse ${CARD_FRAME}`}>
          <div className={`bg-pink-100 ${CARD_IMAGE}`} />
          <div className="w-3/4 h-3 mt-3 bg-pink-100 rounded" />
          <div className="w-1/3 h-3 mt-2 bg-pink-100 rounded" />
        </div>
      ))}
    </div>
  );
}
