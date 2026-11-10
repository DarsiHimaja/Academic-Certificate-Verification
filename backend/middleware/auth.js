const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * Middleware to verify JWT and authenticate user
 */
const protect = async (req, res, next) => {
  let token = null;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authentication token missing or invalid",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "default_jwt_secret");
    const user = await User.findById(decoded.id).select("-passwordHash");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User session expired or user no longer exists",
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Not authorized. Token verification failed.",
      error: err.message,
    });
  }
};

/**
 * Middleware for role-based authorization
 * @param  {...string} roles Allowed roles, e.g. "ISSUER", "STUDENT"
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: role '${req.user ? req.user.role : "UNKNOWN"}' is not authorized to access this resource`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
