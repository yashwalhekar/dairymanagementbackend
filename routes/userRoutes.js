const express = require("express");
const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");
const { getUserProfile } = require("../controller/authController");

// ✅ Fetch logged-in user info
router.get("/me", verifyToken, getUserProfile);

module.exports = router;
