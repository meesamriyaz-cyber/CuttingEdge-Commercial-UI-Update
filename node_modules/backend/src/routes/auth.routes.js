import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";

import {
  registerPrivateClient,
  registerGovtClient,
  login,
  refreshToken,
  verifyGovtCode,
  resendGovtVerificationCode,
  logout,
  getMe,
  deleteMyAccount,
  registerPushToken,
  removePushToken,
} from "../controllers/auth.controller.js";

const router = Router();

router.post("/register/private", registerPrivateClient);
router.post("/register/govt", registerGovtClient);

router.post("/login", login);
router.post("/refresh", refreshToken);
router.get("/me", requireAuth, getMe);
router.delete("/me", requireAuth, deleteMyAccount);
router.post("/push-token", requireAuth, registerPushToken);
router.delete("/push-token", requireAuth, removePushToken);
router.post("/verify", requireAuth, verifyGovtCode);
router.post("/verify/resend", requireAuth, resendGovtVerificationCode);
router.post("/logout", logout);

export default router;
