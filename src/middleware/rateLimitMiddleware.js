import rateLimit from "express-rate-limit";

// 🔐 Strict limiter for auth (login/register/google)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // only 5 requests allowed
  message: {
    success: false,
    message: "Too many attempts. Try again after 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,

  // ✅ Only count failed requests (VERY IMPORTANT)
  skipSuccessfulRequests: true,
});

// 📧 Forgot password limiter (medium strict)
export const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 3, // only 3 requests
  message: {
    success: false,
    message: "Too many password reset requests. Try later.",
  },
});

// 🌐 General API limiter (for all APIs)
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100, // 100 requests allowed
  message: {
    success: false,
    message: "Too many requests. Please slow down.",
  },
});