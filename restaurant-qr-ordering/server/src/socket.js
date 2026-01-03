function initSocket(io) {
  // Only manager should connect to socket
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    // For simplicity: allow only if token exists.
    // (JWT validation can also be done here; keeping light for MVP.)
    if (!token) return next(new Error("Unauthorized"));
    next();
  });

  io.on("connection", (socket) => {
    console.log("🟢 Manager connected:", socket.id);
    socket.on("disconnect", () => console.log("🔴 Manager disconnected:", socket.id));
  });
}

module.exports = { initSocket };