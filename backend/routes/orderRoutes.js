const express = require('express');
const router = express.Router();
const { 
  getAllOrders,
  getOrderById,
  getUserOrders,
  updateOrderStatus,
  updatePaymentStatus
} = require('../controllers/orderController');
const { protect, protectAdmin } = require('../middlewares/authMiddleware');


// Orders are created by the payment flow once PhonePe confirms the payment
// (see utils/checkout.js), so there is no public create route.

// Get all orders (admin only)
router.get('/getAllOrders', protectAdmin, getAllOrders);

// Get order by ID (its customer, or an admin)
router.get('/:id', protect, getOrderById);

// Get orders for a specific user (that user, or an admin)
router.get('/user/:userId', protect, getUserOrders);

router.put('/:orderId/status', protectAdmin, updateOrderStatus);
router.put('/:orderId/payment-status', protectAdmin, updatePaymentStatus);


module.exports = router;