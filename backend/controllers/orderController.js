const Order = require('../models/Order');
const User = require('../models/userModel');
const { categoryProduct } = require('../models/userModel');

// Create new order
const createOrder = async (req, res) => {
  try {
    const { userId, items, address, couponCode, paymentMethod } = req.body;

    // Validate required fields
    if (!userId || !items || items.length === 0 || !address) {
      return res.status(400).json({ 
        success: false,
        error: "Missing required fields: userId, items, or address" 
      });
    }

    // Get user and validate
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ 
        success: false,
        error: "User not found" 
      });
    }

    // Calculate subtotal and validate products
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await categoryProduct.findById(item.productId._id);
      if (!product) {
        return res.status(404).json({ 
          success: false,
          error: `Product ${item.productId._id} not found` 
        });
      }

            // Find the stock entry for the specific size
      const sizeStock = product.stockBySize.find(s => s.size === item.size);
      if (!sizeStock) {
        return res.status(400).json({
          success: false,
          error: `Size ${item.size} not available for product ${product.name}`
        });
      }

      // Check stock availability
      if (sizeStock.quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          error: `Not enough stock for ${product.name} (${item.size}). Available: ${sizeStock.quantity}`
        });
      }

      // Deduct stock
      sizeStock.quantity -= item.quantity;

      // Save updated stock for the product
      await product.save(); 

      subtotal += product.offerPrice * item.quantity;

      orderItems.push({
        productId: product._id,
        size: item.size,
        quantity: item.quantity,
        price: product.offerPrice,
        name: product.name,
        image: product.images[0]
      });
    }

    // Calculate totals
    const tax = subtotal * 0.18; // 18% tax
    const shippingCharge = subtotal > 1000 ? 0 : 50; // Free shipping above ₹1000
    const discount = couponCode === 'SALE15' ? subtotal * 0.15 : 0; // Example coupon
    const total = subtotal + tax + shippingCharge - discount;

    // Create new order
    const order = new Order({
      user: userId,
      items: orderItems,
      shippingAddress: address,
      paymentMethod: paymentMethod || 'UPI',
      couponCode,
      subtotal,
      tax,
      shippingCharge,
      discount,
      total,
      status: 'pending',
      paymentStatus: 'pending'
    });

    await order.save();

    // Clear user's cart after successful order creation
    // user.cart = [];
    // await user.save();

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      order,
      paymentStatus: 'Pending'
    });

  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ 
      success: false,
      error: "Failed to create order",
      details: error.message 
    });
  }
};

// Get all orders (Admin)
const getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = {};

    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate('user', 'firstName lastName phoneNumber email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Order.countDocuments(query);

    res.status(200).json({
      success: true,
      total: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      orders
    });

  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ 
      success: false,
      error: "Failed to fetch orders" 
    });
  }
};

// Get order by ID
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id)
      .populate('user', 'firstName lastName email phoneNumber')
      .populate('items.productId', 'name offerPrice images');

    if (!order) {
      return res.status(404).json({ 
        success: false,
        error: "Order not found" 
      });
    }

    res.status(200).json({
      success: true,
      order
    });

  } catch (error) {
    console.error("Error fetching order:", error);
    res.status(500).json({ 
      success: false,
      error: "Failed to fetch order" 
    });
  }
};

// Get orders for a specific user
const getUserOrders = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 5 } = req.query;

    const orders = await Order.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Order.countDocuments({ user: userId });

    res.status(200).json({
      success: true,
      total: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      orders
    });

  } catch (error) {
    console.error("Error fetching user orders:", error);
    res.status(500).json({ 
      success: false,
      error: "Failed to fetch user orders" 
    });
  }
};

// Update order status
const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: "Invalid status value"
      });
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      { status },
      { new: true }
    ).populate('user', 'firstName lastName phoneNumber email');

    if (!order) {
      return res.status(404).json({
        success: false,
        error: "Order not found"
      });
    }

    res.status(200).json({
      success: true,
      order
    });

  } catch (error) {
    console.error("Error updating order status:", error);
    res.status(500).json({ 
      success: false,
      error: "Failed to update order status" 
    });
  }
};

// Update payment status
const updatePaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { paymentStatus } = req.body;

    const validPaymentStatuses = ['pending', 'completed', 'failed', 'refunded'];
    
    if (!validPaymentStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        error: "Invalid payment status value"
      });
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      { paymentStatus },
      { new: true }
    ).populate('user', 'firstName lastName phoneNumber email');

    if (!order) {
      return res.status(404).json({
        success: false,
        error: "Order not found"
      });
    }

    res.status(200).json({
      success: true,
      order
    });

  } catch (error) {
    console.error("Error updating payment status:", error);
    res.status(500).json({ 
      success: false,
      error: "Failed to update payment status" 
    });
  }
};


module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  getUserOrders,
  updateOrderStatus,
  updatePaymentStatus
};