import User from "../models/User.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../utils/generateTokens.js";
import { getEmailProvider, sendMail } from "../utils/email.js";

const VERIFICATION_CODE_TTL_MINUTES = 15;

const normalizeEmail = (value) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

const DEFAULT_OFFICIAL_EMAIL_SUFFIXES = ["gov.in", "nic.in"];

const DEFAULT_BLOCKED_EMAIL_DOMAINS = [
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.co.in",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "aol.com",
  "proton.me",
  "protonmail.com",
  "zoho.com",
  "rediffmail.com",
];

const parseDomainList = (value) =>
  String(value || "")
    .split(",")
    .map((item) => item.trim().toLowerCase().replace(/^@/, ""))
    .filter(Boolean);

const getEmailDomain = (email) => {
  const parts = normalizeEmail(email).split("@");
  return parts.length === 2 ? parts[1] : "";
};

const domainMatches = (domain, allowedDomains) =>
  allowedDomains.some(
    (allowed) => domain === allowed || domain.endsWith(`.${allowed}`),
  );

const getOfficialEmailPolicy = () => {
  const allowedFromEnv = parseDomainList(process.env.GOVT_EMAIL_ALLOWED_DOMAINS);
  const blockedFromEnv = parseDomainList(process.env.GOVT_EMAIL_BLOCKED_DOMAINS);

  return {
    allowedDomains: [
      ...new Set([...DEFAULT_OFFICIAL_EMAIL_SUFFIXES, ...allowedFromEnv]),
    ],
    blockedDomains: [
      ...new Set([...DEFAULT_BLOCKED_EMAIL_DOMAINS, ...blockedFromEnv]),
    ],
  };
};

const validateOfficialGovtEmail = (email) => {
  const domain = getEmailDomain(email);
  const { allowedDomains, blockedDomains } = getOfficialEmailPolicy();

  if (!domain || !email.includes("@")) {
    return {
      valid: false,
      message: "Enter a valid official government email address",
    };
  }

  if (domainMatches(domain, blockedDomains)) {
    return {
      valid: false,
      message:
        "Public email providers are not accepted for government registration. Use your department-issued official email.",
    };
  }

  if (!domainMatches(domain, allowedDomains)) {
    return {
      valid: false,
      message: `Official email must use an approved government domain such as ${allowedDomains
        .map((item) => `@${item}`)
        .join(", ")}.`,
    };
  }

  return { valid: true, domain };
};

const createVerificationCode = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

const setGovtVerificationCode = (user) => {
  user.verificationCode = createVerificationCode();
  user.verificationCodeExpires = new Date(
    Date.now() + VERIFICATION_CODE_TTL_MINUTES * 60 * 1000,
  );
};

const ensureGovtRole = (user) => {
  if (user.clientType !== "PUBLIC") return false;

  const roles = Array.isArray(user.roles) ? user.roles : [];
  const nextRoles = roles.filter((role) => role !== "private_client");

  if (!nextRoles.includes("public_sector_client")) {
    nextRoles.push("public_sector_client");
  }

  const changed =
    nextRoles.length !== roles.length ||
    nextRoles.some((role, index) => role !== roles[index]);

  if (changed) {
    user.roles = nextRoles;
  }

  return changed;
};

const getSafeUser = (user) => {
  const safeUser = user.toObject ? user.toObject() : { ...user };
  delete safeUser.password;
  delete safeUser.verificationCode;
  delete safeUser.verificationCodeExpires;
  delete safeUser.passwordResetToken;
  delete safeUser.passwordResetExpires;
  return safeUser;
};

const getAuthCookieOptions = (maxAge) => {
  const isProduction = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    ...(isProduction ? { partitioned: true } : {}),
    ...(typeof maxAge === "number" ? { maxAge } : {}),
  };
};

const EXPO_PUSH_TOKEN_REGEX = /^(Expo|Exponent)PushToken\[[^\]]+\]$/;

const sendGovtVerificationEmail = async (user) => {
  if (!user.officialEmail) {
    return { sent: false, error: "Official email is missing" };
  }

  try {
    const result = await sendMail({
      to: user.officialEmail,
      subject: "Government Account Verification",
      text: `Your Cutting Edge Enterprises government account verification code is ${user.verificationCode}. This code will expire in ${VERIFICATION_CODE_TTL_MINUTES} minutes.`,
      html: `
        <p>Dear ${user.name},</p>
        <p>Your Cutting Edge Enterprises government account verification code is:</p>
        <p style="font-size:24px;font-weight:700;letter-spacing:4px">${user.verificationCode}</p>
        <p>This code will expire in ${VERIFICATION_CODE_TTL_MINUTES} minutes.</p>
        <p>If you did not request this account, please ignore this email.</p>
      `,
    });

    const accepted = Array.isArray(result.accepted)
      ? result.accepted.map((email) => email.toLowerCase())
      : [];
    const recipientAccepted = accepted.includes(user.officialEmail.toLowerCase());

    if (!recipientAccepted) {
      console.error("Government verification email was not accepted:", {
        to: user.officialEmail,
        accepted: result.accepted,
        rejected: result.rejected,
        response: result.response,
      });

      return {
        sent: false,
        error: `${getEmailProvider()} did not accept the official email recipient`,
      };
    }

    return {
      sent: true,
      provider: result.provider || getEmailProvider(),
      messageId: result.messageId,
    };
  } catch (err) {
    console.error("Government verification email failed:", err.message);
    return { sent: false, error: err.message };
  }
};

/**
 * =========================
 * REGISTER – PRIVATE CLIENT
 * =========================
 */
export const registerPrivateClient = async (req, res) => {
  try {
    const { password } = req.body;
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email = normalizeEmail(req.body.email);

    if (!name || !email || typeof password !== "string" || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, and password are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "An account with this email already exists" });
    }

    const user = await User.create({
      name,
      email,
      password,
      clientType: "PRIVATE",
      govtValidationStatus: null,
      emailVerified: true,
    });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    res.status(201).json({
      message: "Private client registered successfully",
      user: getSafeUser(user),
      accessToken,
      refreshToken,
    });
  } catch (err) {
    console.error(err);
    if (err?.code === 11000) {
      return res
        .status(400)
        .json({ message: "An account with this email already exists" });
    }
    res.status(500).json({ message: "Registration failed" });
  }
};

/**
 * ======================
 * REGISTER – GOVT CLIENT
 * ======================
 */
export const registerGovtClient = async (req, res) => {
  try {
    const { password } = req.body;
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const departmentName =
      typeof req.body.departmentName === "string"
        ? req.body.departmentName.trim()
        : "";
    const email = normalizeEmail(req.body.email);
    const officialEmail = normalizeEmail(req.body.officialEmail);

    if (
      !name ||
      !email ||
      !officialEmail ||
      typeof password !== "string" ||
      !password ||
      !departmentName
    ) {
      return res.status(400).json({
        message:
          "Name, email, password, department, and official email are required",
      });
    }

    const officialEmailValidation = validateOfficialGovtEmail(officialEmail);
    if (!officialEmailValidation.valid) {
      return res.status(400).json({
        message: officialEmailValidation.message,
      });
    }

    const existingUser = await User.findOne({
      $or: [
        { email },
        { email: officialEmail },
        { officialEmail: email },
        { officialEmail },
      ],
    });

    if (existingUser) {
      const message =
        existingUser.email === email
          ? "An account with this login email already exists"
          : existingUser.officialEmail === officialEmail
            ? "This official email is already linked to an account"
            : "An account already exists for these email details";

      return res.status(400).json({ message });
    }

    const user = new User({
      name,
      email,
      officialEmail,
      departmentName,
      password,
      clientType: "PUBLIC",
      govtValidationStatus: "PENDING",
      emailVerified: false,
      roles: ["public_sector_client"],
    });

    setGovtVerificationCode(user);
    ensureGovtRole(user);
    await user.save();

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    const emailDelivery = await sendGovtVerificationEmail(user);

    if (!emailDelivery.sent) {
      return res.status(201).json({
        message:
          "Government client registered, but the verification email could not be sent. Please use the resend option after logging in.",
        user: getSafeUser(user),
        accessToken,
        refreshToken,
        emailDelivery: {
          sent: false,
          provider: getEmailProvider(),
          error: emailDelivery.error,
        },
      });
    }

    res.status(201).json({
      message: "Government client registered. Verification code sent.",
      user: getSafeUser(user),
      accessToken,
      refreshToken,
      emailDelivery: {
        sent: true,
        provider: emailDelivery.provider,
      },
    });
  } catch (err) {
    console.error(err);
    if (err?.code === 11000) {
      return res
        .status(400)
        .json({ message: "An account already exists for these email details" });
    }
    res.status(500).json({ message: "Registration failed" });
  }
};

/**
 * ==========================
 * VERIFY GOVERNMENT CLIENT
 * ==========================
 */
export const verifyGovtCode = async (req, res) => {
  try {
    const code = String(req.body.code || "").trim();
    const userId = req.user._id;

    const user = await User.findById(userId);

    if (!user || user.clientType !== "PUBLIC") {
      return res.status(400).json({ message: "Invalid government client" });
    }

    if (user.govtValidationStatus === "VERIFIED") {
      return res.status(400).json({ message: "Already verified" });
    }

    if (
      user.verificationCode !== code ||
      user.verificationCodeExpires < Date.now()
    ) {
      return res
        .status(400)
        .json({ message: "Invalid or expired verification code" });
    }

    // ✅ FIX: set BOTH flags correctly
    user.govtValidationStatus = "VERIFIED";
    user.emailVerified = true;
    user.verificationCode = null;
    user.verificationCodeExpires = null;
    ensureGovtRole(user);

    await user.save();

    try {
      await sendMail({
        to: user.officialEmail || user.email,
        subject: "Government Account Verified",
        text: `Dear ${user.name}, your Cutting Edge Enterprises government account has been successfully verified. You can now access all government client features.`,
        html: `
          <p>Dear ${user.name},</p>
          <p>Your Cutting Edge Enterprises government account has been <strong>successfully verified</strong>.</p>
          <p>You can now log in and access all government client features.</p>
          <p>Regards,<br/>Cutting Edge Enterprises</p>
        `,
      });
    } catch (mailErr) {
      console.error("Govt verification success email failed:", mailErr.message);
    }

    res.status(200).json({
      message: "Government account verified successfully",
      user: getSafeUser(user),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Verification failed" });
  }
};

/**
 * ===============================
 * RESEND GOVERNMENT VERIFY CODE
 * ===============================
 */
export const resendGovtVerificationCode = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user || user.clientType !== "PUBLIC") {
      return res.status(400).json({ message: "Invalid government client" });
    }

    if (user.govtValidationStatus === "VERIFIED") {
      return res.status(400).json({ message: "Account is already verified" });
    }

    setGovtVerificationCode(user);
    ensureGovtRole(user);
    await user.save();

    const emailDelivery = await sendGovtVerificationEmail(user);

    if (!emailDelivery.sent) {
      return res.status(502).json({
        message:
          "Verification code was generated, but email delivery failed. Please contact support or try again later.",
      });
    }

    res.status(200).json({
      message: `Verification code sent to ${user.officialEmail}`,
      user: getSafeUser(user),
      emailDelivery: { sent: true },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not resend verification code" });
  }
};

/**
 * ==========
 * LOGIN
 * ==========
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    // 🔑 Normalize email input

    const normalizedEmail = normalizeEmail(email);

    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password",
    );

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Your account has been deactivated. Please contact support for assistance.",
        code: "ACCOUNT_DEACTIVATED",
      });
    }

    ensureGovtRole(user);
    user.lastLogin = new Date();

    const verificationRequired =
      user.clientType === "PUBLIC" && user.govtValidationStatus === "PENDING";

    const needsFreshVerificationCode =
      verificationRequired &&
      (!user.verificationCode ||
        !user.verificationCodeExpires ||
        user.verificationCodeExpires < Date.now());

    if (needsFreshVerificationCode) {
      setGovtVerificationCode(user);
    }

    await user.save();

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    let emailDelivery;
    let emailError;
    if (needsFreshVerificationCode) {
      try {
        emailDelivery = await sendGovtVerificationEmail(user);
      } catch (err) {
        emailError = err.message;
        emailDelivery = { sent: false, error: err.message };
      }
    }

    // Set HTTP-only cookies for web compatibility alongside Bearer JSON tokens for mobile
    res.cookie("accessToken", accessToken, getAuthCookieOptions(24 * 60 * 60 * 1000));
    res.cookie("refreshToken", refreshToken, getAuthCookieOptions(7 * 24 * 60 * 60 * 1000));
    res.status(200).json({
      message: "Login successful",
      accessToken,
      refreshToken,
      user: getSafeUser(user),
      verificationRequired,
      emailDelivery: emailDelivery
        ? { sent: emailDelivery.sent, error: emailError }
        : undefined,
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Login failed" });
  }
};
// inside auth.controller.js (replace the exported refreshToken)
export const refreshToken = async (req, res) => {
  try {
    // Accept refresh token from body, cookie, or header (flexible)
    const incomingRefresh =
      req.body?.refreshToken ||
      req.cookies?.refreshToken ||
      req.headers["x-refresh-token"];

    if (!incomingRefresh) {
      return res.status(401).json({ message: "Refresh token missing" });
    }

    let decoded;
    try {
      decoded = jwt.verify(incomingRefresh, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.isActive === false || user.deletedAt) {
      return res.status(403).json({
        message: "Account is deactivated",
        code: "ACCOUNT_DEACTIVATED",
      });
    }

    // Use your token helper to maintain consistent payload & expiry
    const newAccessToken = generateAccessToken(user);

    res.status(200).json({
      accessToken: newAccessToken,
      user: getSafeUser(user),
    });
  } catch (err) {
    console.error("Refresh token error:", err);
    res.status(500).json({ message: "Could not refresh token" });
  }
};

/**
 * ==========
 * LOGOUT
 * ==========
 */
export const logout = async (req, res) => {
  try {
    // Clear the auth cookies
    res.clearCookie("accessToken", getAuthCookieOptions());
    res.clearCookie("refreshToken", getAuthCookieOptions());

    res.status(200).json({ message: "Logged out successfully" });
  } catch (err) {
    console.error("Logout error:", err);
    res.status(500).json({ message: "Logout failed" });
  }
};

/**
 * ==========
 * CURRENT USER (GET /auth/me)
 * ==========
 */
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user || user.isActive === false || user.deletedAt) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({ user: getSafeUser(user) });
  } catch (err) {
    console.error("getMe error:", err);
    return res.status(500).json({ message: "Could not fetch profile" });
  }
};

/**
 * ============================================
 * SELF-SERVICE ACCOUNT DELETION (DELETE /auth/me)
 * Required for Apple App Store & Google Play compliance.
 * Anonymizes PII while keeping historical orders/quotes intact for GST/audit.
 * ============================================
 */
export const deleteMyAccount = async (req, res) => {
  try {
    const password =
      typeof req.body?.password === "string" ? req.body.password : "";

    if (!password) {
      return res
        .status(400)
        .json({ message: "Password confirmation is required to delete your account" });
    }

    const user = await User.findById(req.user._id).select("+password");
    if (!user || user.deletedAt) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.roles?.includes("admin")) {
      return res.status(403).json({
        message: "Admin accounts cannot be deleted from self-service. Contact another administrator.",
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Incorrect password" });
    }

    const anonymizedSuffix = `${user._id.toString()}-${Date.now()}`;
    user.name = "Deleted User";
    user.email = `deleted+${anonymizedSuffix}@deleted.invalid`;
    user.officialEmail = undefined;
    user.departmentName = undefined;
    user.addresses = [];
    user.wishlist = [];
    user.pushTokens = [];
    user.verificationCode = null;
    user.verificationCodeExpires = null;
    user.passwordResetToken = null;
    user.passwordResetExpires = null;
    user.isActive = false;
    user.deletedAt = new Date();
    // Invalidate previous credentials with a cryptographically random unusable password
    user.password = `deleted_${crypto.randomBytes(32).toString("hex")}`;
    await user.save();

    res.clearCookie("accessToken", getAuthCookieOptions());
    res.clearCookie("refreshToken", getAuthCookieOptions());

    return res.status(200).json({
      message: "Your account has been deleted and personal data removed.",
    });
  } catch (err) {
    console.error("deleteMyAccount error:", err);
    return res.status(500).json({ message: "Could not delete account" });
  }
};

/**
 * ============================================
 * EXPO PUSH TOKEN REGISTRATION (POST /auth/push-token)
 * ============================================
 */
export const registerPushToken = async (req, res) => {
  try {
    const token =
      typeof req.body?.token === "string" ? req.body.token.trim() : "";
    const platformRaw =
      typeof req.body?.platform === "string"
        ? req.body.platform.trim().toLowerCase()
        : "unknown";
    const platform = ["ios", "android", "web"].includes(platformRaw)
      ? platformRaw
      : "unknown";

    if (!token || !EXPO_PUSH_TOKEN_REGEX.test(token)) {
      return res.status(400).json({ message: "Invalid push notification token" });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const existing = Array.isArray(user.pushTokens) ? user.pushTokens : [];
    const filtered = existing.filter((entry) => entry.token !== token);
    filtered.push({ token, platform, updatedAt: new Date() });

    // Keep at most 10 most recent devices per user
    user.pushTokens = filtered.slice(-10);
    await user.save();

    return res.status(200).json({ message: "Push token registered" });
  } catch (err) {
    console.error("registerPushToken error:", err);
    return res.status(500).json({ message: "Could not register push token" });
  }
};

export const removePushToken = async (req, res) => {
  try {
    const token =
      typeof req.body?.token === "string" ? req.body.token.trim() : "";
    if (!token) {
      return res.status(400).json({ message: "Push token is required" });
    }

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { pushTokens: { token } },
    });

    return res.status(200).json({ message: "Push token removed" });
  } catch (err) {
    console.error("removePushToken error:", err);
    return res.status(500).json({ message: "Could not remove push token" });
  }
};
