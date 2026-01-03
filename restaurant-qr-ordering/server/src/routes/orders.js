const express = require("express");
const MenuItem = require("../models/MenuItem");
const Order = require("../models/Order");
const { managerAuth } = require("../middleware/managerAuth");

function isValidTable(tableNo) {
  const min = Number(process.env.TABLE_MIN || 1);
  const max = Number(process.env.TABLE_MAX || 15);
  return Number.isInteger(tableNo) && tableNo >= min && tableNo <= max;
}

module.exports = function ordersRouter(io) {
  const router = express.Router();

  // Customer places an order (NO AUTH)
  router.post("/", async (req, res) => {
    const { tableNo, items, orderNote = "", clientOrderKey } = req.body || {};

    if (!isValidTable(tableNo)) {
      return res.status(400).json({ message: "Invalid table number" });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Items required" });
    }
    if (!clientOrderKey) {
      return res.status(400).json({ message: "clientOrderKey required" });
    }

    // Build snapshot items safely
    const ids = items.map((x) => x.itemId);
    const menuItems = await MenuItem.find({ _id: { $in: ids }, isAvailable: true });

    const menuMap = new Map(menuItems.map((m) => [String(m._id), m]));
    const snapshotItems = [];

    for (const it of items) {
      const m = menuMap.get(String(it.itemId));
      const qty = Number(it.qty || 0);
      if (!m || !Number.isInteger(qty) || qty < 1) continue;

      snapshotItems.push({
        itemId: m._id,
        nameSnapshot: m.name,
        priceSnapshot: m.price,
        qty,
        note: String(it.note || "")
      });
    }

    if (snapshotItems.length === 0) {
      return res.status(400).json({ message: "No valid items (maybe sold out?)" });
    }

    try {
      const order = await Order.create({
        tableNo,
        items: snapshotItems,
        orderNote: String(orderNote || ""),
        clientOrderKey: String(clientOrderKey)
      });

      // 🔥 Real-time push to manager dashboard
      io.emit("order.created", {
        id: order._id,
        tableNo: order.tableNo,
        status: order.status,
        items: order.items,
        orderNote: order.orderNote,
        createdAt: order.createdAt
      });

      return res.status(201).json({ orderId: order._id, status: order.status });
    } catch (e) {
      // Duplicate clientOrderKey => return success-ish (idempotent)
      if (String(e?.code) === "11000") {
        const existing = await Order.findOne({ clientOrderKey });
        return res.status(200).json({ orderId: existing?._id, status: existing?.status });
      }
      console.error(e);
      return res.status(500).json({ message: "Failed to create order" });
    }
  });

  // Manager fetches orders (AUTH)
  router.get("/", managerAuth, async (req, res) => {
    const status = req.query.status;
    const q = status ? { status } : {};
    const orders = await Order.find(q).sort({ createdAt: -1 }).limit(200);
    res.json({ orders });
  });

  // Manager updates status (AUTH)
  router.patch("/:id/status", managerAuth, async (req, res) => {
    const { status } = req.body || {};
    const allowed = ["PLACED", "CONFIRMED", "COMPLETED", "CANCELLED"];
    if (!allowed.includes(status)) return res.status(400).json({ message: "Invalid status" });

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!order) return res.status(404).json({ message: "Order not found" });

    io.emit("order.updated", {
      id: order._id,
      status: order.status,
      tableNo: order.tableNo,
      updatedAt: order.updatedAt
    });

    res.json({ ok: true, order });
  });

  return router;
};