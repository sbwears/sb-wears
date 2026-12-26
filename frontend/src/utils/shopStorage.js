// Wishlist and recently viewed products, kept in this browser's localStorage.
// Only a small snapshot of each product is stored, enough to draw a shop product card.
import { useEffect, useState } from "react";

const WISHLIST_KEY = "sbw_wishlist";
const RECENT_KEY = "sbw_recently_viewed";
const RECENT_LIMIT = 12;
const CHANGE_EVENT = "shopStorageUpdated";

const read = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const write = (key, items) => {
  localStorage.setItem(key, JSON.stringify(items));
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

export const toSnapshot = (product) => ({
  _id: product._id,
  name: product.name,
  image: product.images?.[0] || product.image || "",
  mrp: product.mrp,
  offerPrice: product.offerPrice,
  discount: product.discount,
  availableSizes: product.availableSizes || [],
});

export const getWishlist = () => read(WISHLIST_KEY);

export const isInWishlist = (productId) =>
  getWishlist().some((item) => item._id === productId);

// Adds the product if absent, removes it if present. Returns the new state.
export const toggleWishlist = (product) => {
  const items = getWishlist();
  const exists = items.some((item) => item._id === product._id);
  write(
    WISHLIST_KEY,
    exists
      ? items.filter((item) => item._id !== product._id)
      : [toSnapshot(product), ...items]
  );
  return !exists;
};

export const removeFromWishlist = (productId) =>
  write(
    WISHLIST_KEY,
    getWishlist().filter((item) => item._id !== productId)
  );

export const getRecentlyViewed = () => read(RECENT_KEY);

export const recordRecentlyViewed = (product) => {
  if (!product?._id) return;
  const rest = getRecentlyViewed().filter((item) => item._id !== product._id);
  write(RECENT_KEY, [toSnapshot(product), ...rest].slice(0, RECENT_LIMIT));
};

export const clearRecentlyViewed = () => write(RECENT_KEY, []);

// Re-renders the caller whenever the wishlist or history changes (in any tab).
export const useShopStorage = (getter) => {
  const [items, setItems] = useState(getter);

  useEffect(() => {
    const refresh = () => setItems(getter());
    window.addEventListener(CHANGE_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(CHANGE_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [getter]);

  return items;
};
