import React from "react";
import ProductCard from "./ProductCard";

// Responsive grid of product cards. Pass onRemove to show a remove button on each card.
const ProductList = ({ products = [], onRemove }) => {
  if (products.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} onRemove={onRemove} />
      ))}
    </div>
  );
};

export default ProductList;
