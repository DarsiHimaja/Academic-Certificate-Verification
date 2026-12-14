const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ success: false, message: "Authentication required" });
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret === "default_jwt_secret") {
      return res.status(503).json({ success: false, message: "Authentication is not configured securely" });
    }
    const decoded = jwt.verify(token, secret, { algorithms: ["HS256"] });
    const user = await User.findById(decoded.id).select("-passwordHash");
    if (!user) return res.status(401).json({ success: false, message: "User session is no longer valid" });
    req.user = user;
    return next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid or expired authentication token" });
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: "You are not authorized to access this resource" });
  }
  return next();
};

module.exports = { protect, authorize };
