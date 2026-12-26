import React from "react";
import ProductGrid from "./shop/ProductGrid";

// Grid of shop product cards (wishlist, recently viewed). The heart on each
// card adds or removes it from the wishlist.
const ProductList = ({ products = [] }) => {
  if (products.length === 0) return null;
  return <ProductGrid products={products} />;
};

export default ProductList;
