const express = require("express");
const router = express.Router();

// Mock users (temporary — no database yet)
const users = [
  { id: 1, email: "student@test.com", password: "1234", role: "student" },
  { id: 2, email: "staff@test.com", password: "1234", role: "staff" }
];

// POST /auth/login
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password required" });
  }

  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = user.role === "staff" ? "staff-token" : "student-token";

  return res.json({
    message: "Login successful",
    role: user.role,
    token
  });
});

module.exports = router;
