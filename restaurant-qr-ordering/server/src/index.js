require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const http = require("http");
const { Server } = require("socket.io");

const { connectDB } = require("./db");
const { initSocket } = require("./socket");

const authRoutes = require("./routes/auth");
const menuRoutes = require("./routes/menu");
const ordersRoutesFactory = require("./routes/orders");

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.use(
  cors({
    origin: process.env.ALLOWED_ORIGIN || true,
    credentials: true
  })
);

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.ALLOWED_ORIGIN || true,
    credentials: true
  }
});

initSocket(io);

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/orders", ordersRoutesFactory(io));

// ✅ Serve built frontend if available (production)
const clientDist = path.join(__dirname, "..", "..", "client", "dist");
app.use(express.static(clientDist));

// React Router fallback (only if dist exists)
app.get("*", (req, res) => {
  res.sendFile(path.join(clientDist, "index.html"));
});

async function start() {
  await connectDB(process.env.MONGO_URL);
  const port = Number(process.env.PORT || 3000);

  server.listen(port, "0.0.0.0", () => {
    console.log(`✅ Server running on http://0.0.0.0:${port}`);
  });
}

start().catch((e) => {
  console.error("❌ Failed to start server", e);
  process.exit(1);
});