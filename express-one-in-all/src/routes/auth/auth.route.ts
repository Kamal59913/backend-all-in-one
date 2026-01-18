import express from "express";
import {
  forgotPassword,
  forgotPasswordOtp,
  getUserDetails,
  resetPassword,
  resetPasswordOtp,
  signin,
  updatePassword,
  verifyOtp,
  signupTokenBased,
  completeSignup,
  signupOtpBased,
  verifySignupOtp,
} from "../../controller/auth/auth.controller";
import { auth } from "../../middleware/auth/auth.middleware";

const router = express.Router();

// --- Session & Profile ---
router.post("/signin", signin);
router.get("/profile", auth, getUserDetails);
router.post("/update-password", auth, updatePassword);

// --- Password Reset (Magic Link) ---
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

// --- Password Reset (OTP) ---
router.post("/forgot-password/otp", forgotPasswordOtp);
router.post("/reset-password/otp", resetPasswordOtp);
router.post("/verify-otp", verifyOtp); // General OTP verification

// --- Signup (Token/Link Based) ---
router.post("/signup", signupTokenBased);
router.get("/complete-signup", completeSignup);

// --- Signup (OTP Based) ---
router.post("/signup/otp", signupOtpBased);
router.post("/verify-signup-otp", verifySignupOtp);

export default router;
