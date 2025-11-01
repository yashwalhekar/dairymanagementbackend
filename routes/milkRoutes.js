const express = require("express");
const router = express.Router();
const { addEntry, getEntries } = require("../controller/milkController");
const { verifyToken, isAdmin } = require("../middleware/authMiddleware");

router.post("/add", verifyToken, isAdmin, addEntry);
router.get("/", verifyToken, getEntries);

module.exports = router;
