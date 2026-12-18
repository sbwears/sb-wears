import React from "react";
import ProductCard from "./ProductCard";
import ProductList from "./ProductList";
import {
  clearRecentlyViewed,
  getRecentlyViewed,
  useShopStorage,
} from "../utils/shopStorage";

// Products this browser opened recently.
// layout="strip": horizontal row for product pages (hidden when empty).
// layout="grid": full section for the account page.
export default function RecentlyViewed({ excludeId, layout = "strip" }) {
  const items = useShopStorage(getRecentlyViewed).filter(
    (item) => item._id !== excludeId
  );

  if (layout === "grid") {
    return (
      <div className="p-5 bg-white">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-semibold">Recently Viewed</h2>
          {items.length > 0 && (
            <button
              type="button"
              className="text-sm text-gray-600 underline"
              onClick={clearRecentlyViewed}
            >
              Clear history
            </button>
          )}
        </div>
        {items.length === 0 ? (
          <p className="text-gray-600">No recently viewed products yet.</p>
        ) : (
          <ProductList products={items} />
        )}
      </div>
    );
  }

  if (items.length === 0) return null;

  return (
    <section className="mt-16">
      <h2 className="mb-6 text-2xl text-center">Recently Viewed</h2>
      <div className="flex flex-row gap-3 pb-2 overflow-x-auto">
        {items.map((item) => (
          <ProductCard key={item._id} product={item} className="flex-none w-56" />
        ))}
      </div>
    </section>
  );
}
