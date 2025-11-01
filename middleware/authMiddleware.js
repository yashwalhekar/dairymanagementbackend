const jwt = require("jsonwebtoken");

exports.verifyToken = (req, res, next) => {
  // Get the Authorization header
  const authHeader = req.headers.authorization || req.headers.Authorization;
  if (!authHeader)
    return res.status(401).json({ message: "No token provided" });

  // Expecting format: "Bearer <token>"
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : null;
  if (!token)
    return res.status(401).json({ message: "Token missing or malformed" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET); // ✅ Must match login secret
    req.userId = decoded.id;
    req.role = decoded.role;
    req.dairyCode = decoded.dairyCode; // ✅ new field instead of farmerId
    next();
  } catch (err) {
    console.error("JWT verification error:", err);
    return res.status(403).json({ message: "Failed to authenticate token" });
  }
};

// ✅ Check if user is admin
exports.isAdmin = (req, res, next) => {
  if (req.role !== "admin") {
    return res.status(403).json({ message: "Admin access only" });
  }
  next();
};
