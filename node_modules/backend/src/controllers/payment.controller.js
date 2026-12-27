import {
  instance,
  getRazorpayKey,
  verifyPaymentSignature,
  isWebhookConfigured,
  verifyWebhookSignature,
} from "../utils/razorpay.js";
import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import mongoose from "mongoose";
import { sendOrderConfirmationEmail, sendPaymentFailedEmail } from "../utils/orderEmail.js";
import {
  isServiceablePincode,
  getDistanceForPincode,
  calculateDeliveryCharge,
} from "../utils/delivery.js";

/**
 * Atomically marks a PENDING order as PAID, decrements stock, clears cart,
 * and sends confirmation email. Shared by client verify and Razorpay webhook.
 */
async function finalizePaidOrder({
  razorpayOrderId,
  razorpayPaymentId,
  shippingAddress,
  expectedUserId = null,
}) {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const order = await Order.findOne({ razorpayOrderId }).session(session);
    if (!order) {
      throw { status: 404, message: "Order not found" };
    }

    if (expectedUserId && order.user.toString() !== expectedUserId.toString()) {
      throw { status: 403, message: "Not authorized to modify this order" };
    }

    if (order.paymentStatus === "PAID") {
      await session.abortTransaction();
      session.endSession();
      return { alreadyPaid: true, orderId: order._id };
    }

    order.paymentStatus = "PAID";
    order.status = "PROCESSING";
    order.razorpayPaymentId = razorpayPaymentId;
    if (shippingAddress) {
      order.shippingAddress = shippingAddress;
    }
    await order.save({ session });

    // Reduce stock atomically so concurrent paid orders cannot oversell
    for (const item of order.items) {
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { session, new: true },
      );

      if (!updatedProduct) {
        throw {
          status: 409,
          message:
            "Stock changed before payment could be finalized. Please contact support.",
        };
      }
    }

    await Cart.findOneAndUpdate(
      { user: order.user },
      { items: [] },
      { session },
    );

    await session.commitTransaction();
    session.endSession();

    const emailOrder = await Order.findById(order._id)
      .populate("user", "name email")
      .populate("items.product", "name price sku");

    try {
      await sendOrderConfirmationEmail({ order: emailOrder, user: emailOrder?.user });
    } catch (mailErr) {
      console.error("Order confirmation email failed:", mailErr.message);
    }

    return { alreadyPaid: false, orderId: order._id };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
}

export const createRazorpayOrderFromCart = async (req, res) => {
  try {
    const { pincode } = req.body;

    const cart = await Cart.findOne({ user: req.user._id }).populate(
      "items.product",
    );

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    for (const item of cart.items) {
      const availableStock = Number(item.product.stock || 0);
      if (item.quantity > availableStock) {
        return res.status(400).json({
          message:
            availableStock > 0
              ? `Only ${availableStock} left in stock for ${item.product.name}`
              : `${item.product.name} is out of stock`,
        });
      }
    }

    const GST_RATE = 18;

    const orderItems = cart.items.map((item) => ({
      product: item.product._id,
      quantity: item.quantity,
      priceAtOrder: item.product.price,
    }));

    const inclusiveTotal = orderItems.reduce(
      (sum, item) => sum + item.priceAtOrder * item.quantity,
      0,
    );

    const cleanPincode = typeof pincode === "string" || typeof pincode === "number"
      ? String(pincode).trim()
      : "";

    if (!cleanPincode) {
      return res.status(400).json({ message: "Pincode is required" });
    }

    if (!isServiceablePincode(cleanPincode)) {
      return res.status(400).json({
        message: "Sorry, we do not deliver to this pincode yet. We currently serve Kashmir Division only.",
      });
    }

    const distanceKm = getDistanceForPincode(cleanPincode);
    const deliveryCharge = calculateDeliveryCharge(distanceKm, inclusiveTotal);

    const taxableAmount = (inclusiveTotal * 100) / (100 + GST_RATE);
    const totalTax = inclusiveTotal - taxableAmount;

    const pricing = {
      baseAmount: taxableAmount,
      discountAmount: 0,
      taxableAmount,
      cgst: totalTax / 2,
      sgst: totalTax / 2,
      totalTax,
      grandTotal: inclusiveTotal + (deliveryCharge || 0),
    };

    const orderAmount = Math.round((inclusiveTotal + (deliveryCharge || 0)) * 100);

    const razorpayOrder = await instance.orders.create({
      amount: orderAmount,
      currency: "INR",
      receipt: `order_${Date.now()}`,
      payment_capture: 1,
    });

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalAmount: inclusiveTotal,
      pricing,
      status: "PLACED",
      paymentStatus: "PENDING",
      razorpayOrderId: razorpayOrder.id,
      pincode: cleanPincode,
      deliveryCharge: deliveryCharge || 0,
      distanceKm,
      isServiceable: true,
    });

    return res.json({
      key: getRazorpayKey(),
      razorpayOrderId: razorpayOrder.id,
      orderId: order._id,
      amount: razorpayOrder.amount,
      deliveryCharge: deliveryCharge || 0,
      distanceKm,
      grandTotal: pricing.grandTotal,
    });
  } catch (err) {
    console.error("Create Razorpay order error:", err);
    return res.status(500).json({ message: "Could not create payment order" });
  }
};

export const verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, shippingAddress } =
      req.body;

    if (
      typeof razorpay_order_id !== "string" ||
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_signature !== "string" ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({ message: "Invalid payment payload" });
    }

    if (!verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
      return res.status(400).json({ message: "Payment verification failed" });
    }

    const result = await finalizePaidOrder({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      shippingAddress,
      expectedUserId: req.user._id,
    });

    return res.json({
      success: true,
      message: result.alreadyPaid
        ? "Order already paid"
        : "Payment verified and order finalized",
      orderId: result.orderId,
    });
  } catch (err) {
    console.error("verifyRazorpayPayment error:", err);
    return res.status(err.status || 500).json({
      message: err.message || "Payment verification failed",
    });
  }
};

export const getKey = async (req, res) => {
  try {
    res.status(200).json({ key: getRazorpayKey() });
  } catch (err) {
    res.status(500).json({ message: "Could not fetch Razorpay key" });
  }
};

/**
 * Payment reconciliation endpoint for mobile UPI/app-switch flows.
 * Authenticated owner or admin can poll the authoritative payment state.
 */
export const getPaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ message: "Invalid order ID" });
    }

    const order = await Order.findById(orderId).select(
      "user status paymentStatus razorpayOrderId razorpayPaymentId pricing totalAmount deliveryCharge updatedAt",
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const isAdmin = req.user.roles?.includes("admin");
    if (!isAdmin && order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to view this order" });
    }

    return res.json({
      orderId: order._id,
      status: order.status,
      paymentStatus: order.paymentStatus,
      razorpayOrderId: order.razorpayOrderId,
      razorpayPaymentId: order.razorpayPaymentId,
      grandTotal: order.pricing?.grandTotal ?? order.totalAmount,
      updatedAt: order.updatedAt,
    });
  } catch (err) {
    console.error("getPaymentStatus error:", err);
    return res.status(500).json({ message: "Could not fetch payment status" });
  }
};

/**
 * Server-to-server Razorpay webhook handler.
 * Verifies HMAC-SHA256 signature against req.rawBody using RAZORPAY_WEBHOOK_SECRET.
 */
export const handleRazorpayWebhook = async (req, res) => {
  try {
    if (!isWebhookConfigured()) {
      return res.status(503).json({ message: "Razorpay webhook secret not configured" });
    }

    const signature = req.headers["x-razorpay-signature"];
    if (!req.rawBody || !verifyWebhookSignature(req.rawBody, signature)) {
      return res.status(400).json({ message: "Invalid webhook signature" });
    }

    const event = req.body?.event;
    const paymentEntity = req.body?.payload?.payment?.entity;
    const orderEntity = req.body?.payload?.order?.entity;
    const razorpayOrderId = paymentEntity?.order_id || orderEntity?.id;
    const razorpayPaymentId = paymentEntity?.id;

    if (!razorpayOrderId) {
      return res.status(200).json({ received: true, ignored: true });
    }

    if (event === "payment.captured" || event === "order.paid") {
      await finalizePaidOrder({
        razorpayOrderId,
        razorpayPaymentId: razorpayPaymentId || "webhook_captured",
      });
    } else if (event === "payment.failed") {
      const order = await Order.findOne({ razorpayOrderId }).populate("user", "name email");
      if (order && order.paymentStatus !== "PAID") {
        order.paymentStatus = "FAILED";
        order.status = "CANCELLED";
        if (razorpayPaymentId) {
          order.razorpayPaymentId = razorpayPaymentId;
        }
        await order.save();

        try {
          await sendPaymentFailedEmail({
            order,
            user: order.user,
            error:
              paymentEntity?.error_description ||
              paymentEntity?.error_reason ||
              "Payment failed",
          });
        } catch (mailErr) {
          console.error("Webhook payment failed email error:", mailErr.message);
        }
      }
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error("handleRazorpayWebhook error:", err);
    return res.status(err.status === 404 ? 200 : 500).json({
      message: err.message || "Webhook processing failed",
    });
  }
};

export const reportPaymentFailed = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, error } = req.body;

    if (typeof razorpay_order_id !== "string" || !razorpay_order_id) {
      return res.status(400).json({ message: "razorpay_order_id is required" });
    }

    const order = await Order.findOne({
      razorpayOrderId: razorpay_order_id,
    }).populate("user", "name email");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.user?._id?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to modify this order" });
    }

    if (order.paymentStatus === "PAID") {
      return res.status(200).json({ message: "Order already paid", orderId: order._id });
    }

    order.paymentStatus = "FAILED";
    order.status = "CANCELLED";
    if (typeof razorpay_payment_id === "string" && razorpay_payment_id) {
      order.razorpayPaymentId = razorpay_payment_id;
    }
    await order.save();

    const errorDescription =
      typeof error === "string"
        ? error
        : error?.description || error?.reason || "Payment failed";

    try {
      await sendPaymentFailedEmail({
        order,
        user: order.user,
        error: errorDescription,
      });
    } catch (mailErr) {
      console.error("Payment failed email error:", mailErr.message);
    }

    return res.json({
      success: true,
      message: "Payment failure recorded",
      orderId: order._id,
    });
  } catch (err) {
    console.error("reportPaymentFailed error:", err);
    return res.status(500).json({ message: "Could not report payment failure" });
  }
};
