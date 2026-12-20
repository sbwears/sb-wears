const transactionController=require("../controllers/User/Phonepecontroller");
const express=require('express');
const router=express.Router();
const { protectAdmin, protectCustomer } = require("../middlewares/authMiddleware");

router.post("/addpaymentphonepay", protectCustomer, transactionController.addPaymentPhone);
router.put("/updateStatuspayment/:id", protectAdmin, transactionController.updateStatuspayment);
router.get("/getallpayment", protectAdmin, transactionController.getallpayment);
// Called by PhonePe. Not trusted: it only triggers a status check with PhonePe.
router.post("/payment-callback",transactionController.paymentcallback);
router.get("/checkPayment/:id", protectCustomer, transactionController.checkPayment);
module.exports=router; 