const express = require("express");
const MenuItem = require("../models/MenuItem");

const router = express.Router();

router.get("/", async (_req, res) => {
  const items = await MenuItem.find({}).sort({ category: 1, sortOrder: 1, name: 1 });
  res.json({ items });
});

module.exports = router;