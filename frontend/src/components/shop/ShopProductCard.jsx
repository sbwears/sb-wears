import React, { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { IoBagHandleOutline, IoHeart, IoHeartOutline } from "react-icons/io5";
import { resolveImageUrl } from "../../utils/imageUrl";
import {
  getWishlist,
  toggleWishlist,
  useShopStorage,
} from "../../utils/shopStorage";

const formatPrice = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

// Frame shared by product cards and "Coming soon" tiles, so a row lines up.
export const CARD_FRAME =
  "flex flex-col h-full min-w-0 p-2 bg-white border border-pink-100 rounded-2xl";
export const CARD_IMAGE = "relative overflow-hidden rounded-xl aspect-[4/5]";

// Pink product tile used everywhere products are listed in the shop.
// "Add to Cart" opens the product page, where a size is chosen before adding.
export default function ShopProductCard({ product }) {
  const navigate = useNavigate();
  const wishlist = useShopStorage(getWishlist);
  const isWished = wishlist.some((item) => item._id === product._id);
  const image = product.images?.[0] || product.image;
  const price = product.offerPrice ?? product.mrp;
  const hasDiscount = product.mrp && product.offerPrice && product.mrp > product.offerPrice;
  const openProduct = useCallback(
    () => navigate(`/product/${product._id}`),
    [navigate, product._id]
  );

  return (
    <div
      className={`group cursor-pointer transition-all hover:border-pink-300 hover:shadow-md ${CARD_FRAME}`}
      onClick={openProduct}
    >
      <div className={`bg-pink-100 ${CARD_IMAGE}`}>
        {image && (
          <img
            src={resolveImageUrl(image)}
            alt={product.name}
            loading="lazy"
            className="object-cover object-top w-full h-full transition-transform duration-300 group-hover:scale-105"
          />
        )}
        <button
          type="button"
          aria-label={isWished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={isWished}
          className="absolute p-1.5 bg-white rounded-full shadow-sm top-2 right-2 hover:bg-pink-50"
          onClick={(event) => {
            event.stopPropagation();
            toggleWishlist(product);
          }}
        >
          {isWished ? (
            <IoHeart className="w-4 h-4 text-rose-500" />
          ) : (
            <IoHeartOutline className="w-4 h-4 text-gray-700" />
          )}
        </button>
      </div>

      <div className="flex flex-col flex-1 px-1 pt-2.5">
        <p className="text-xs font-medium text-gray-900 truncate sm:text-sm">{product.name}</p>
        <p className="mt-1 text-sm font-semibold text-rose-700">
          {formatPrice(price)}
          {hasDiscount && (
            <span className="ml-2 text-xs font-normal text-gray-400 line-through">
              {formatPrice(product.mrp)}
            </span>
          )}
        </p>
        <div className="flex-1 min-h-[0.625rem]" />
        <button
          type="button"
          className="flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium transition-colors border rounded-full border-rose-300 text-rose-600 group-hover:bg-rose-500 group-hover:border-rose-500 group-hover:text-white"
          onClick={(event) => {
            event.stopPropagation();
            openProduct();
          }}
        >
          <IoBagHandleOutline className="w-4 h-4" />
          Add to Cart
        </button>
      </div>
    </div>
  );
}
