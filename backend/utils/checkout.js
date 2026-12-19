const { User, categoryProduct } = require("../models/userModel");
const { supabase } = require("../models/supabaseModel");

const ADDRESS_FIELDS = ["name", "phone", "street", "city", "state", "pincode"];
const UNIQUE_VIOLATION = "23505";

// A problem the customer can fix; the message is safe to show them.
class CheckoutError extends Error {}

const cleanAddress = (address) => {
  const cleaned = { country: "India" };
  for (const field of ADDRESS_FIELDS) {
    const value = String(address?.[field] ?? "").trim();
    if (!value || value.length > 200) {
      throw new CheckoutError(`Please enter a valid ${field}`);
    }
    cleaned[field] = value;
  }
  return cleaned;
};

// Builds the order from the customer's saved cart and current product prices.
// Nothing about the items or the amount is taken from the browser.
const buildOrderFromCart = async (userId, address) => {
  const shippingAddress = cleanAddress(address);
  const user = await User.findById(userId);
  if (!user) throw new CheckoutError("User not found");
  if (!user.cart.length) throw new CheckoutError("Your cart is empty");

  const items = [];
  for (const { productId, size, quantity } of user.cart) {
    const product = await categoryProduct.findById(productId);
    if (!product || product.status === false) {
      throw new CheckoutError("An item in your cart is no longer available");
    }
    const price = Number(product.offerPrice);
    if (!Number.isInteger(quantity) || quantity < 1 || !(price > 0)) {
      throw new CheckoutError(`${product.name} cannot be ordered right now`);
    }
    const inStock =
      product.stockBySize.find((stock) => stock.size === size)?.quantity || 0;
    if (inStock < quantity) {
      throw new CheckoutError(
        `Not enough stock for ${product.name} (${size}). Available: ${inStock}`
      );
    }
    items.push({
      productId: product._id,
      name: product.name,
      image: product.images?.[0],
      size,
      quantity,
      price,
    });
  }

  // Prices include all taxes, so the total is what the customer saw at checkout.
  const paise = items.reduce(
    (sum, item) => sum + Math.round(item.price * 100) * item.quantity,
    0
  );
  return { items, shippingAddress, total: paise / 100 };
};

// Returns false when there was less stock left than was ordered.
const deductStock = async ({ productId, size, quantity }) => {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const current = await supabase
      .from("product_size_stock")
      .select("quantity")
      .eq("product_id", productId)
      .eq("size", size);
    if (current.error) throw current.error;
    if (!current.data.length) return false;

    const before = current.data[0].quantity;
    // Only applies if nobody changed the stock since it was read.
    const updated = await supabase
      .from("product_size_stock")
      .update({ quantity: Math.max(0, before - quantity) })
      .eq("product_id", productId)
      .eq("size", size)
      .eq("quantity", before)
      .select("quantity");
    if (updated.error) throw updated.error;
    if (updated.data.length) return before >= quantity;
  }
  return false;
};

// Creates the order for a confirmed payment. The order reuses the transaction's
// id, so the database itself rejects a second order for the same payment.
// Returns a note for staff when something needs attention, otherwise null.
const createPaidOrder = async (transaction, order) => {
  const now = new Date().toISOString();
  const inserted = await supabase.from("orders").insert({
    id: transaction._id,
    user_id: transaction.userId,
    items: order.items,
    shipping_address: order.shippingAddress,
    payment_method: "Online",
    subtotal: order.total,
    tax: 0,
    shipping_charge: 0,
    discount: 0,
    total: order.total,
    status: "pending",
    payment_status: "completed",
    created_at: now,
    updated_at: now,
  });
  if (inserted.error?.code === UNIQUE_VIOLATION) return null;
  if (inserted.error) throw inserted.error;

  // The customer has paid, so from here on problems are noted, not thrown.
  const problems = [];
  for (const item of order.items) {
    try {
      if (!(await deductStock(item))) {
        problems.push(`Check stock: ${item.name} (${item.size})`);
      }
    } catch (error) {
      console.error("Stock update failed:", error);
      problems.push(`Stock not updated: ${item.name} (${item.size})`);
    }
    const removed = await supabase
      .from("cart_items")
      .delete()
      .eq("user_id", transaction.userId)
      .eq("product_id", item.productId)
      .eq("size", item.size);
    if (removed.error) console.error("Cart cleanup failed:", removed.error);
  }
  return problems.join("; ") || null;
};

module.exports = { CheckoutError, buildOrderFromCart, createPaidOrder };
