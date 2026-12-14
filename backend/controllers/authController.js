const User = require("../models/User");
const jwt = require("jsonwebtoken");

const generateToken = (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret === "default_jwt_secret") {
    throw new Error("JWT_SECRET must be configured with a strong secret");
  }
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role, name: user.name, studentId: user.studentId },
    secret,
    { expiresIn: "1h" }
  );
};

/**
 * Public registration is deliberately student-only.
 * ISSUER accounts must be provisioned through a trusted administrative process.
 */
exports.register = async (req, res) => {
  try {
    const { name, email, password, studentId } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Name, email and password are required" });
    }
    if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ success: false, message: "Invalid registration fields" });
    }
    if (name.trim().length < 2 || name.trim().length > 100 ||
        email.trim().length > 254 || password.length < 10 || password.length > 128) {
      return res.status(400).json({ success: false, message: "Registration fields do not meet the required limits" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ success: false, message: "An account with this email already exists" });
    }

    const passwordHash = await User.hashPassword(password);
    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: "STUDENT",
      studentId: typeof studentId === "string" && studentId.trim() ? studentId.trim() : null,
    });

    const token = generateToken(newUser);
    return res.status(201).json({
      success: true,
      message: "Student account registered successfully",
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        studentId: newUser.studentId,
        createdAt: newUser.createdAt,
      },
    });
  } catch (err) {
    console.error("Auth register error:", err.message);
    return res.status(500).json({ success: false, message: "Registration could not be completed" });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }
    const token = generateToken(user);
    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentId: user.studentId,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error("Auth login error:", err.message);
    return res.status(500).json({ success: false, message: "Login could not be completed" });
  }
};

exports.getMe = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        studentId: req.user.studentId,
        createdAt: req.user.createdAt,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to retrieve user profile" });
  }
};
