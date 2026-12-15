const express = require('express');
const router = express.Router();
const { 
  createOrder, 
  getAllOrders,
  getOrderById,
  getUserOrders,
  updateOrderStatus,
  updatePaymentStatus
} = require('../controllers/orderController');
const protect = require('../middlewares/authMiddleware');


// Create new order (authenticated users)
router.post('/createOrder', createOrder);

// Get all orders (admin only)
router.get('/getAllOrders',  getAllOrders);

// Get order by ID
router.get('/:id', getOrderById);

// Get orders for a specific user
router.get('/user/:userId', protect, getUserOrders);

router.put('/:orderId/status', updateOrderStatus);
router.put('/:orderId/payment-status', updatePaymentStatus);


module.exports = router;