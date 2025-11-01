const express = require("express");
const router = express.Router();
const { getFarmers, getAllUsers } = require("../controller/adminController");
const { verifyToken } = require("../middleware/authMiddleware"); // middleware to set req.role & req.userId

// Admin-only routes

router.get("/farmers", verifyToken, getFarmers);
router.get("/users", verifyToken, getAllUsers);

module.exports = router;
