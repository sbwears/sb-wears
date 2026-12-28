const transactionModel = require("../../models/PhonepeModel");
const { requireEnv } = require("../../config/env");
const { supabase } = require("../../models/supabaseModel");
const { CheckoutError, buildOrderFromCart, createPaidOrder } = require("../../utils/checkout");

const { StandardCheckoutClient, Env, CreateSdkOrderRequest } = require("pg-sdk-node");


const siteUrl = (process.env.SITE_URL || "https://sbwears.com")
  .replace(/\/$/, "");

// Initialize PhonePe only when a payment operation needs it.
let phonePeClient;

const getPhonePeClient = () => {
  if (phonePeClient) return phonePeClient;

  const clientId = requireEnv("PHONEPE_CLIENT_ID");
  const clientSecret = requireEnv("PHONEPE_CLIENT_SECRET");

  const clientVersion = Number(
    process.env.PHONEPE_CLIENT_VERSION || 1
  );

  const env =
    (process.env.PHONEPE_ENV || "PRODUCTION").toUpperCase() === "SANDBOX"
      ? Env.SANDBOX
      : Env.PRODUCTION;

  phonePeClient = StandardCheckoutClient.getInstance(
    clientId,
    clientSecret,
    clientVersion,
    env
  );

  return phonePeClient;
};


const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const parseOrder = (transaction) => {
  try {
    const order = JSON.parse(transaction.config);
    return Array.isArray(order.items) && order.shippingAddress && order.total > 0
      ? order
      : null;
  } catch {
    return null;
  }
};

// Asks PhonePe for the real state of a payment and, once it is paid in full,
// creates the order. Safe to call any number of times for the same payment.
const settlePayment = async (transaction) => {
  if (transaction.orderId) return transaction;

  const { state, amount } = await getPhonePeClient().getOrderStatus(
  transaction._id);
  const changes = { status: state, updated_at: new Date().toISOString() };

  if (state === "COMPLETED") {
    const order = parseOrder(transaction);
    if (amount !== Math.round(transaction.amount * 100)) {
      changes.order_error = `Paid amount does not match: ${amount} paise`;
    } else if (!order) {
      changes.order_error = "Paid, but the order details are missing";
    } else {
      const problem = await createPaidOrder(transaction, order);
      if (problem) changes.order_error = problem;
      changes.order_id = transaction._id;
    }
    if (changes.order_error) {
      console.error(`Payment ${transaction._id} needs attention: ${changes.order_error}`);
    }
  }

  const { error } = await supabase
    .from("payment_transactions")
    .update(changes)
    .eq("id", transaction._id);
  if (error) throw error;

  return { ...transaction, status: state, orderId: changes.order_id || null };
};

class Transaction {

  async addPaymentPhone(req, res) {
    try {
      const { userId } = req.user;
      const order = await buildOrderFromCart(userId, req.body?.address);

      const data = await transactionModel.create({
        userId,
        username: order.shippingAddress.name,
        Mobile: order.shippingAddress.phone,
        orderRef: `ORDER_${Date.now()}`,
        amount: order.total,
        config: order,
      });

      const merchantOrderId = data._id; // Use DB _id as unique order ID
      const paymentRequest = CreateSdkOrderRequest.StandardCheckoutBuilder()
        .merchantOrderId(merchantOrderId)
        .amount(Math.round(order.total * 100)) // Convert to paise
        .redirectUrl(`${siteUrl}/PaymentSuccess?transactionId=${merchantOrderId}`)
        .build();

      const response = await getPhonePeClient().pay(paymentRequest);
      if (!response.redirectUrl) {
        console.error("Invalid PhonePe response:", response);
        return res.status(500).json({ error: "PhonePe did not return a URL" });
      }

      return res.status(200).json({
        orderId: response.orderId,
        merchantID: merchantOrderId,
        url: response.redirectUrl,
      });
    } catch (error) {
      if (error instanceof CheckoutError) {
        return res.status(400).json({ error: error.message });
      }
      console.error("Payment Error:", error);
      return res.status(500).json({ error: "Payment processing failed" });
    }
  }

  async updateStatuspayment(req, res) {
    try {
      let id = req.params.id;
      let data = await transactionModel.findById(id);
      if (!data) return res.status(400).json({ error: "Data not found" });
      data.status = "Completed";
      await data.save();
      return res.status(200).json({ success: "Successfully Completed" });
    } catch (error) {
      console.error("Payment update failed:", error);
      return res.status(500).json({ error: "Could not update the payment" });
    }
  }

  async checkPayment(req, res) {
    try {
      const { id } = req.params;
      const transaction = UUID.test(id) ? await transactionModel.findById(id) : null;
      if (!transaction || transaction.userId !== req.user.userId) {
        return res.status(404).json({ error: "Payment not found" });
      }

      const { status, username, amount, orderId } = await settlePayment(transaction);
      return res.status(200).json({ success: { status, username, amount, orderId } });
    } catch (error) {
      console.error("Payment check failed:", error);
      return res.status(502).json({ error: "Could not check the payment status" });
    }
  }

  // PhonePe webhook. Anyone can call this address, so the only thing read from
  // the message is which payment to look up; PhonePe itself is asked the result.
  async paymentcallback(req, res) {
    try {
      const id = req.body?.payload?.merchantOrderId;
      const transaction = UUID.test(id) ? await transactionModel.findById(id) : null;
      if (transaction) await settlePayment(transaction);
      return res.status(200).send("Callback processed");
    } catch (error) {
      // An error status makes PhonePe send the callback again later.
      console.error("Payment callback failed:", error);
      return res.status(500).send("Callback failed");
    }
  }

  async getallpayment(req, res) {
    try {
      let data = await transactionModel.find({}).sort({ _id: -1 });
      return res.status(200).json({ success: data });
    } catch (error) {
      console.error("Error fetching payments:", error);
      return res.status(500).json({ error: "Could not load payments" });
    }
  }

}

module.exports = new Transaction();

