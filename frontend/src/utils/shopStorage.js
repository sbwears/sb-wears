// Wishlist and recently viewed products, kept in this browser's localStorage.
// The wishlist is also saved on the server, so it follows the customer to other
// devices; the local copy lets hearts show without waiting.
// Only a small snapshot of each product is stored, enough to draw a shop product card.
import { useEffect, useState } from "react";
import axios from "axios";
import { isLoggedIn, requestLogin } from "./session";

const WISHLIST_URL = "/api/users/wishlist";
// Each customer has their own wishlist: sbw_wishlist_<user id>.
const WISHLIST_KEY = "sbw_wishlist";
const wishlistKey = () => `${WISHLIST_KEY}_${localStorage.getItem("userId")}`;
// Set once this browser's wishlist has been copied to the server.
const syncedKey = () => `sbw_synced_${localStorage.getItem("userId")}`;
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

// Empty when nobody is logged in.
export const getWishlist = () => {
  if (!isLoggedIn()) return [];
  // Wishlists saved before they were per customer go to the first one to log in.
  const shared = localStorage.getItem(WISHLIST_KEY);
  if (shared !== null) {
    if (localStorage.getItem(wishlistKey()) === null) {
      localStorage.setItem(wishlistKey(), shared);
    }
    localStorage.removeItem(WISHLIST_KEY);
  }
  return read(wishlistKey());
};

// Wishlist requests run one at a time, so quick taps reach the server in order.
let queue = Promise.resolve();
let waiting = 0;

// Every wishlist request answers with the customer's whole list. It replaces the
// local copy, unless newer changes are still waiting to be sent.
const sendToServer = (request, onError) => {
  const userId = localStorage.getItem("userId");
  const isSameUser = () => isLoggedIn() && localStorage.getItem("userId") === userId;

  waiting += 1;
  queue = queue.then(async () => {
    try {
      if (!isSameUser()) return;
      const { data } = await request();
      if (isSameUser() && waiting === 1) {
        write(wishlistKey(), data.products.map(toSnapshot));
      }
    } catch (error) {
      console.error("Wishlist not saved:", error);
      if (isSameUser()) onError?.(error);
    } finally {
      waiting -= 1;
    }
  });
};

// Loads the customer's wishlist from the server. The first time in a browser,
// products saved only there are added to the server's list.
export const syncWishlist = () => {
  if (!isLoggedIn()) return;
  sendToServer(async () => {
    if (localStorage.getItem(syncedKey())) return axios.get(WISHLIST_URL);

    const productIds = getWishlist().map((item) => item._id).slice(0, 100);
    const response = productIds.length
      ? await axios.post(WISHLIST_URL, { productIds })
      : await axios.get(WISHLIST_URL);
    if (isLoggedIn()) localStorage.setItem(syncedKey(), "1");
    return response;
  });
};

const setWished = (product, isWished) => {
  const others = getWishlist().filter((item) => item._id !== product._id);
  write(wishlistKey(), isWished ? [toSnapshot(product), ...others] : others);
};

// Adds the product if absent, removes it if present. The heart changes at once
// and changes back if the server could not save it.
// Visitors who are not logged in are asked to log in instead.
export const toggleWishlist = (product) => {
  if (!isLoggedIn()) {
    requestLogin("Please login to add products to your wishlist");
    return;
  }
  const isWished = !getWishlist().some((item) => item._id === product._id);
  setWished(product, isWished);
  sendToServer(
    () =>
      isWished
        ? axios.post(WISHLIST_URL, { productIds: [product._id] })
        : axios.delete(`${WISHLIST_URL}/${product._id}`),
    (error) => {
      // Not in the database yet: keep it here, syncWishlist sends it later.
      if (error.response?.status === 503) return;
      setWished(product, !isWished);
      alert("Could not update your wishlist. Please try again.");
    }
  );
};

export const getRecentlyViewed = () => read(RECENT_KEY);

export const recordRecentlyViewed = (product) => {
  if (!product?._id) return;
  const rest = getRecentlyViewed().filter((item) => item._id !== product._id);
  write(RECENT_KEY, [toSnapshot(product), ...rest].slice(0, RECENT_LIMIT));
};

export const clearRecentlyViewed = () => write(RECENT_KEY, []);

// Forgets everything saved in this browser, except a wishlist that has not
// reached the server yet.
export const logout = () => {
  const unsavedWishlist = localStorage.getItem(syncedKey()) ? null : wishlistKey();
  Object.keys(localStorage)
    .filter((key) => key !== unsavedWishlist)
    .forEach((key) => localStorage.removeItem(key));
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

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
