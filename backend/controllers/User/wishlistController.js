const { supabase } = require("../../models/supabaseModel");

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const MAX_ITEMS_PER_REQUEST = 100;
// Reported while sql/2026-12-28_wishlist.sql has not been run.
const TABLE_MISSING = ["PGRST205", "PGRST200", "42P01"];

const run = async (query) => {
  const { data, error } = await query;
  if (error) throw error;
  return data;
};

// The customer's products, newest first, with just what a product card needs.
const readWishlist = async (userId) => {
  const rows = await run(
    supabase
      .from("wishlist_items")
      .select(
        "added_at, product:category_products(id, name, images, mrp, offer_price, discount, available_sizes, status)"
      )
      .eq("user_id", userId)
      .order("added_at", { ascending: false })
  );
  return rows
    .map((row) => row.product)
    .filter((product) => product && product.status !== false)
    .map((product) => ({
      _id: product.id,
      name: product.name,
      images: (product.images || []).slice(0, 1),
      mrp: product.mrp,
      offerPrice: product.offer_price,
      discount: product.discount,
      availableSizes: product.available_sizes,
    }));
};

// Every wishlist route answers with the whole list after the change.
const respond = (change) => async (req, res) => {
  try {
    const { userId } = req.user;
    if (change && !(await change(req, userId))) {
      return res.status(400).json({ error: "Invalid product" });
    }
    return res.status(200).json({ products: await readWishlist(userId) });
  } catch (error) {
    if (TABLE_MISSING.includes(error.code)) {
      return res.status(503).json({ error: "Wishlist is not set up yet" });
    }
    console.error("Wishlist error:", error);
    return res.status(500).json({ error: "Could not update the wishlist" });
  }
};

const getWishlist = respond();

// Body: { productIds }, newest first. Ones already saved are left as they are.
const addToWishlist = respond(async (req, userId) => {
  const ids = req.body?.productIds;
  if (
    !Array.isArray(ids) ||
    ids.length === 0 ||
    ids.length > MAX_ITEMS_PER_REQUEST ||
    !ids.every((id) => typeof id === "string" && UUID.test(id))
  ) {
    return false;
  }

  // Skip products that have since been deleted.
  const existing = new Set(
    (await run(supabase.from("category_products").select("id").in("id", ids))).map(
      (product) => product.id
    )
  );
  const now = Date.now();
  const rows = [...new Set(ids.map((id) => id.toLowerCase()))]
    .filter((id) => existing.has(id))
    .map((id, index) => ({
      user_id: userId,
      product_id: id,
      added_at: new Date(now - index).toISOString(), // keeps the given order
    }));
  if (rows.length > 0) {
    await run(
      supabase
        .from("wishlist_items")
        .upsert(rows, { onConflict: "user_id,product_id", ignoreDuplicates: true })
    );
  }
  return true;
});

const removeFromWishlist = respond(async (req, userId) => {
  const { productId } = req.params;
  if (!UUID.test(productId)) return false;
  await run(
    supabase
      .from("wishlist_items")
      .delete()
      .eq("user_id", userId)
      .eq("product_id", productId)
  );
  return true;
});

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
