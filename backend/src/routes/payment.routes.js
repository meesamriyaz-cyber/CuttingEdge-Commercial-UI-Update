import express from "express";
import {
  createRazorpayOrderFromCart,
  verifyRazorpayPayment,
  getKey,
  reportPaymentFailed,
  getPaymentStatus,
  handleRazorpayWebhook,
} from "../controllers/payment.controller.js";
import {
  requireAuth,
  requirePrivateClient,
} from "../middleware/auth.middleware.js";
const router = express.Router();

// Server-to-server Razorpay webhook (signature verified against rawBody)
router.post("/razorpay/webhook", handleRazorpayWebhook);

// Get Razorpay key for frontend
router.get("/razorpay/key", requireAuth, requirePrivateClient, getKey);

// Poll authoritative order payment status (critical for mobile UPI app-switch recovery)
router.get("/razorpay/status/:orderId", requireAuth, getPaymentStatus);

router.post(
  "/razorpay/create-order",
  requireAuth,
  requirePrivateClient,
  createRazorpayOrderFromCart,
);

router.post(
  "/razorpay/verify",
  requireAuth,
  requirePrivateClient,
  verifyRazorpayPayment,
);

router.post(
  "/razorpay/failure",
  requireAuth,
  requirePrivateClient,
  reportPaymentFailed,
);

export default router;
