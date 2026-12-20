const Order = require('../models/Order');
const { canAccessUser } = require('../middlewares/authMiddleware');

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

    // Same answer as a missing order, so ids can't be probed.
    if (!canAccessUser(req, order.user?._id)) {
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

    // Customers may only read their own orders.
    if (!canAccessUser(req, userId)) {
      return res.status(403).json({
        success: false,
        error: "You can only view your own orders"
      });
    }

    const orders = await Order.find({ user: userId })
      .populate('user', 'firstName lastName phoneNumber email')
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
  getAllOrders,
  getOrderById,
  getUserOrders,
  updateOrderStatus,
  updatePaymentStatus
};