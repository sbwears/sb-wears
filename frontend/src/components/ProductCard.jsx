import React from "react";
import { useNavigate } from "react-router-dom";
import { IoClose } from "react-icons/io5";
import { resolveImageUrl } from "../utils/imageUrl";

// Card used by the product strips and grids (wishlist, recently viewed, also like).
// Accepts a full product or a stored snapshot (see utils/shopStorage).
export default function ProductCard({ product, onRemove, className = "" }) {
  const navigate = useNavigate();
  const image = product.images?.[0] || product.image;
  const hasDiscount = product.mrp && product.mrp !== product.offerPrice;

  return (
    <div
      className={`relative cursor-pointer ${className}`}
      onClick={() => navigate(`/product/${product._id}`)}
    >
      {onRemove && (
        <button
          type="button"
          aria-label={`Remove ${product.name}`}
          className="absolute z-10 p-1 bg-white rounded-full shadow top-2 right-2 hover:bg-gray-100"
          onClick={(event) => {
            event.stopPropagation();
            onRemove(product);
          }}
        >
          <IoClose className="w-4 h-4" />
        </button>
      )}
      {image ? (
        <img
          className="object-cover object-center w-full aspect-[4/5] bg-gray-100"
          src={resolveImageUrl(image)}
          alt={product.name}
          loading="lazy"
        />
      ) : (
        <div className="w-full aspect-[4/5] bg-gray-100" />
      )}
      <p className="pt-2 pl-2 text-xs text-gray-900 truncate">{product.name}</p>
      <div className="flex flex-row">
        {hasDiscount && (
          <p className="pt-2 pl-2 text-xs text-gray-900 line-through">
            ₹ {product.mrp}
          </p>
        )}
        <p className="pt-2 pl-2 text-xs text-gray-900">₹ {product.offerPrice}</p>
        {hasDiscount && product.discount > 0 && (
          <p className="pt-2 pl-2 text-xs text-red-400">{product.discount} % off</p>
        )}
      </div>
      {product.availableSizes?.length > 0 && (
        <p className="pt-2 pl-2 text-xs text-gray-900">
          {product.availableSizes.join(" ")}
        </p>
      )}
    </div>
  );
}
