import React from "react";
import { Link } from "react-router-dom";
import ProductList from "./ProductList";
import {
  getWishlist,
  removeFromWishlist,
  useShopStorage,
} from "../utils/shopStorage";

export default function WishList() {
  const items = useShopStorage(getWishlist);

  return (
    <div className="p-5 bg-white">
      <h2 className="mb-5 text-xl font-semibold">My Wishlist</h2>
      {items.length === 0 ? (
        <p className="text-gray-600">
          Your wishlist is empty.{" "}
          <Link to="/productsList" className="underline">
            Browse products
          </Link>
        </p>
      ) : (
        <ProductList
          products={items}
          onRemove={(product) => removeFromWishlist(product._id)}
        />
      )}
    </div>
  );
}
