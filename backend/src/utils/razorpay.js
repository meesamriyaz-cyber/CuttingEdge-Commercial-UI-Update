import Razorpay from "razorpay";
import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();

const isProduction = process.env.NODE_ENV === "production";
const prodKeyId = process.env.RAZORPAY_KEY_ID_PROD;
const prodKeySecret = process.env.RAZORPAY_KEY_SECRET_PROD;
const testKeyId = process.env.RAZORPAY_KEY_ID_TEST;
const testKeySecret = process.env.RAZORPAY_KEY_SECRET_TEST;

const hasValidProdKeys =
  prodKeyId && prodKeyId.startsWith("rzp_") && prodKeySecret;

const keyId = isProduction && hasValidProdKeys ? prodKeyId : testKeyId;
const keySecret = isProduction && hasValidProdKeys ? prodKeySecret : testKeySecret;

export const instance =
  keyId && keySecret
    ? new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      })
    : {
        orders: {
          create: async () => {
            throw new Error(
              `Razorpay ${isProduction ? "production" : "test"} keys not configured`,
            );
          },
        },
      };

if (!keyId || !keySecret) {
  console.warn(
    `Razorpay ${isProduction ? "production" : "test"} keys not configured — payment endpoints disabled`,
  );
}

function safeHexEqual(expectedHex, actualHex) {
  if (typeof expectedHex !== "string" || typeof actualHex !== "string") {
    return false;
  }
  const a = Buffer.from(expectedHex, "utf8");
  const b = Buffer.from(actualHex, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export const verifyPaymentSignature = (orderId, paymentId, signature) => {
  if (!keySecret || !orderId || !paymentId || typeof signature !== "string") {
    return false;
  }
  const sign = `${orderId}|${paymentId}`;
  const expectedSign = crypto
    .createHmac("sha256", keySecret)
    .update(sign)
    .digest("hex");

  return safeHexEqual(expectedSign, signature);
};

export const isWebhookConfigured = () =>
  Boolean(process.env.RAZORPAY_WEBHOOK_SECRET);

export const verifyWebhookSignature = (rawBody, signature) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret || !rawBody || typeof signature !== "string") {
    return false;
  }
  const expectedSign = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  return safeHexEqual(expectedSign, signature);
};

export const getRazorpayKey = () => keyId || "";
