import { Router } from "express";

import {
  createQuoteFromEnquiry,
  getMyQuotes,
  getQuoteByEnquiry,
  decideQuote,
  getAllQuotes,
  getQuoteById,
  getQuoteByEnquiryAdmin,
} from "../controllers/quote.controller.js";

import {
  requireAuth,
  requireGovtClient,
  requireGovtVerified,
  requireAdmin,
  requireAdminOrGovtVerified,
} from "../middleware/auth.middleware.js";

import { generateQuotePDF } from "../controllers/quote.pdf.controller.js";

const router = Router();

/* =========================================================
   GOVT USER & SHARED ROUTES
   ========================================================= */

// Govt user: list my quotes (optional dashboard)
router.get(
  "/my",
  requireAuth,
  requireGovtClient,
  requireGovtVerified,
  getMyQuotes,
);

// Admin or verified Govt user: view quote by enquiry ID
// (Previously duplicated, causing Express to block admin requests with 403)
router.get(
  "/by-enquiry/:enquiryId",
  requireAuth,
  requireAdminOrGovtVerified,
  (req, res, next) =>
    req.user.roles?.includes("admin")
      ? getQuoteByEnquiryAdmin(req, res, next)
      : getQuoteByEnquiry(req, res, next),
);

// Govt user: accept / reject quote (FINAL DECISION)
router.post(
  "/by-enquiry/:enquiryId/decision",
  requireAuth,
  requireGovtClient,
  requireGovtVerified,
  decideQuote,
);

/* =========================================================
   ADMIN ROUTES
   ========================================================= */

// Admin: create quote from enquiry (ONLY creation path)
router.post(
  "/from-enquiry/:enquiryId",
  requireAuth,
  requireAdmin,
  createQuoteFromEnquiry,
);

// Admin: view all quotes
router.get("/", requireAuth, requireAdmin, getAllQuotes);

// Authenticated owner or admin: view single quote (READ-ONLY)
router.get("/:id", requireAuth, getQuoteById);

router.get("/:id/pdf", requireAuth, generateQuotePDF);

export default router;
