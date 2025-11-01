const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const milkRoutes = require("./routes/milkRoutes");
const adminRoutes = require("./routes/adminRoutes");
const userRoutes = require("./routes/userRoutes");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json()); // ✅ This parses JSON bodies

app.use("/api/auth", authRoutes);
app.use("/api/milk", milkRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/user", userRoutes);

const PORT = process.env.PORT || 5000; // fallback to 5000 if env is not set
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
