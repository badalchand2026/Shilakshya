
import { rateLimit } from "express-rate-limit";

// TEMPORARY: rate limiting is switched off. Delete this line (and the "skip" lines) to turn it back on.
const SKIP_RATE_LIMIT = () => true;

// Login rate limiter
export const loginLimiter = rateLimit({
  skip: SKIP_RATE_LIMIT,
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
});

// Registration rate limiter
export const registerLimiter = rateLimit({
  skip: SKIP_RATE_LIMIT,
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many registration attempts. Please try again after an hour.",
  },
});

// Forgot password rate limiter
export const forgotPasswordLimiter = rateLimit({
  skip: SKIP_RATE_LIMIT,
  windowMs: 60 * 60 * 1000,
  limit: 3,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many password reset requests. Please try again after an hour.",
  },
});

// Verify OTP rate limiter
export const verifyResetOtpLimiter = rateLimit({
  skip: SKIP_RATE_LIMIT,
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many OTP verification attempts. Please try again after 15 minutes.",
  },
});

// Reset password rate limiter
export const resetPasswordLimiter = rateLimit({
  skip: SKIP_RATE_LIMIT,
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many password reset attempts. Please try again after 15 minutes.",
  },
});

// Refresh token rate limiter
export const refreshLimiter = rateLimit({
  skip: SKIP_RATE_LIMIT,
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many refresh requests. Please try again later.",
  },
});


// Global API rate limiter
export const globalApiLimiter = rateLimit({
  skip: SKIP_RATE_LIMIT,
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again after 15 minutes.",
  },
});



// Contact form rate limiter
export const contactLimiter = rateLimit({
  skip: SKIP_RATE_LIMIT,
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many contact requests. Please try again after an hour.",
  },
});
