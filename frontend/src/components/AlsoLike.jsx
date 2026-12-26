import React, { useEffect, useState } from "react";
import axios from "axios";
import ShopProductCard from "./shop/ShopProductCard";

const MAX_SUGGESTIONS = 8;

// "You may also like": active products from the same subcategory first,
// then from the same category, excluding the product being viewed.
export default function AlsoLike({ product }) {
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    if (!product?._id) return undefined;
    let cancelled = false;

    axios
      .get("/api/admin/category/product")
      .then((res) => {
        const others = (res.data.products || []).filter(
          (item) => item._id !== product._id && item.status !== false
        );
        const sameSubcategory = product.subcategory
          ? others.filter((item) => item.subcategory === product.subcategory)
          : [];
        const sameCategory = others.filter(
          (item) =>
            item.productCategory === product.productCategory &&
            !sameSubcategory.includes(item)
        );
        if (!cancelled) {
          setSuggestions(
            [...sameSubcategory, ...sameCategory].slice(0, MAX_SUGGESTIONS)
          );
        }
      })
      .catch((error) => console.error("Error fetching suggestions:", error));

    return () => {
      cancelled = true;
    };
  }, [product?._id, product?.subcategory, product?.productCategory]);

  if (suggestions.length === 0) return null;

  return (
    <section className="mt-16">
      <h2 className="mb-6 text-2xl text-center">You may also like</h2>
      <div className="flex flex-row gap-3 pb-2 overflow-x-auto">
        {suggestions.map((item) => (
          <div key={item._id} className="flex-none w-44 sm:w-56">
            <ShopProductCard product={item} />
          </div>
        ))}
      </div>
    </section>
  );
}
