const mongoose = require("mongoose");

const OrderItemSchema = new mongoose.Schema(
  {
    itemId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "MenuItem" },
    nameSnapshot: { type: String, required: true },
    priceSnapshot: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
    note: { type: String, default: "" }
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    tableNo: { type: Number, required: true },
    status: {
      type: String,
      enum: ["PLACED", "CONFIRMED", "COMPLETED", "CANCELLED"],
      default: "PLACED"
    },
    items: { type: [OrderItemSchema], required: true },
    orderNote: { type: String, default: "" },
    clientOrderKey: { type: String, required: true } // prevents duplicate orders
  },
  { timestamps: true }
);

OrderSchema.index({ clientOrderKey: 1 }, { unique: true });

module.exports = mongoose.model("Order", OrderSchema);