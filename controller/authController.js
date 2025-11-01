const { pool } = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const secret = process.env.JWT_SECRET;

// 🔐 Login user
exports.login = async (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res
      .status(400)
      .json({ message: "Username and password are required" });
  }

  try {
    // ✅ Fetch user by username
    const [rows] = await pool.query("SELECT * FROM Users WHERE username = ?", [
      username,
    ]);
    const user = rows[0];

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    // ✅ Compare password (hashed or plain)
    const isMatch = user.password.startsWith("$2a$")
      ? await bcrypt.compare(password, user.password)
      : password === user.password;

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    // ✅ Generate JWT token
    const token = jwt.sign(
      { id: user.id, role: user.role, dairyCode: user.dairyCode },
      secret,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      role: user.role,
      userId: user.id,
      dairyCode: user.dairyCode,
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: err.message });
  }
};

// 👤 Get user profile
exports.getUserProfile = async (req, res) => {
  const { userId } = req; // from verifyToken middleware

  try {
    // ✅ Fetch user details
    const [userRows] = await pool.query(
      "SELECT id, username, role, dairyCode FROM Users WHERE id = ?",
      [userId]
    );

    if (!userRows.length) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = userRows[0];

    // ✅ Directly return user info
    res.status(200).json({
      id: user.id,
      username: user.username,
      role: user.role,
      dairyCode: user.dairyCode,
    });
  } catch (err) {
    console.error("Error fetching user profile:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};
