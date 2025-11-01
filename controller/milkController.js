const { pool } = require("../config/db"); // use mysql2/promise connection pool

// ✅ Add daily entry (Admin only)
exports.addEntry = async (req, res) => {
  const { role } = req; // from middleware (decoded token)
  let {
    date,
    shift,
    type,
    dairyCode,
    farmerId,
    milkLtr,
    milkKg,
    fat,
    snf,
    vas,
    rate,
  } = req.body;

  try {
    // ✅ Step 1: Only Admin can add entries
    if (role !== "admin") {
      return res.status(403).json({ error: "Only admin can add milk entries" });
    }

    // ✅ Step 2: Validate required fields
    if (
      !date ||
      !shift ||
      !type ||
      !dairyCode ||
      !farmerId ||
      (!milkLtr && !milkKg) ||
      !rate
    ) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const entryDate = new Date(date);
    if (isNaN(entryDate)) {
      return res.status(400).json({ error: "Invalid date format" });
    }

    // ✅ Step 3: Check if farmer exists and has role 'farmer'
    const [userRows] = await pool.query(
      "SELECT id, role FROM users WHERE id = ?",
      [farmerId]
    );

    const user = userRows[0];
    if (!user) {
      return res.status(404).json({ error: "Farmer not found" });
    }

    // ✅ Step 4: Process milk quantity & calculations
    fat = parseFloat(fat) || 0;
    snf = parseFloat(snf) || 0;
    vas = parseFloat(vas) || 0;
    rate = parseFloat(rate) || 0;

    // ✅ Don't recalculate if both values are already sent correctly from frontend
    milkLtr = parseFloat(milkLtr) || 0;
    milkKg = parseFloat(milkKg) || milkLtr * 1.03;

    const totalAmount = milkLtr * rate;

    // ✅ Step 5: Insert entry
    await pool.query(
      `
      INSERT INTO MilkEntry 
      (date, shift, type, dairyCode, farmerId, milkLtr, milkInKg, fat, snf, vas, rate, totalAmount)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        entryDate,
        shift,
        type,
        dairyCode,
        user.id,
        milkLtr,
        milkKg,
        fat,
        snf,
        vas,
        rate,
        totalAmount,
      ]
    );

    res.json({ message: "Entry added successfully" });
  } catch (err) {
    console.error("Error adding entry:", err);
    res.status(500).json({ error: err.message });
  }
};

// ✅ Get entries (Admin or Farmer)
exports.getEntries = async (req, res) => {
  const { role, userId } = req; // from middleware

  try {
    let query = "";
    let params = [];

    if (role === "admin") {
      // Admin sees all entries with farmer names
      query = `
        SELECT 
          M.*, 
          U.username AS farmerName, 
          U.id AS farmerUserId
        FROM MilkEntry M
        JOIN Users U ON M.farmerId = U.id
        ORDER BY M.date DESC
      `;
    } else if (role === "farmer") {
      // Farmer sees only their own entries
      query = `
        SELECT 
          M.*, 
          U.username AS farmerName
        FROM MilkEntry M
        JOIN Users U ON M.farmerId = U.id
        WHERE M.farmerId = ?
        ORDER BY M.date DESC
      `;
      params = [userId];
    } else {
      return res.status(403).json({ error: "Unauthorized role" });
    }

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error("Error fetching entries:", err);
    res.status(500).json({ error: err.message });
  }
};
