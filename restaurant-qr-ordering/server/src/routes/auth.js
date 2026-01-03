const express = require("express");
const jwt = require("jsonwebtoken");

const router = express.Router();

router.post("/login", (req, res) => {
  const { pin } = req.body || {};
  if (!pin) return res.status(400).json({ message: "PIN required" });

  if (String(pin) !== String(process.env.MANAGER_PIN)) {
    return res.status(401).json({ message: "Wrong PIN" });
  }

  const token = jwt.sign(
    { role: "manager" },
    process.env.JWT_SECRET,
    { expiresIn: "12h" }
  );

  res.json({ token });
});

module.exports = router;