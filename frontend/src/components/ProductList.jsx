import React from "react";
import ProductCard from "./ProductCard";

const ProductList = ({ products = [], addToCart }) => {
  if (products.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2 lg:grid-cols-3">
      {products?.map((product) => (
        <ProductCard key={product.id} product={product} addToCart={addToCart} />
      ))}
    </div>
  );
};

export default ProductList;
