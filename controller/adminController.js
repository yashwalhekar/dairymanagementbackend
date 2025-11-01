const { pool } = require("../config/db");

// ✅ Get all farmers (Admin only)
exports.getFarmers = async (req, res) => {
  const { role } = req;
  if (role !== "admin") return res.status(403).json({ error: "Access denied" });

  try {
    const [rows] = await pool.query(
      "SELECT id, username AS name, dairyCode FROM Users WHERE role = 'farmer'"
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching farmers:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// ✅ Get all users (Admin only)
exports.getAllUsers = async (req, res) => {
  const { role } = req;
  if (role !== "admin") return res.status(403).json({ error: "Access denied" });

  try {
    const [rows] = await pool.query(
      "SELECT id, username, role, dairyCode FROM Users"
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
