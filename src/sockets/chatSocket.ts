import { Server } from "socket.io";

export const setupSocket = (io: Server) => {
  io.on("connection", (socket) => {
    console.log("🔌 User connected:", socket.id);

    socket.on("joinRoom", (room) => {
      socket.join(room);
      socket.emit("joined", `Joined room ${room}`);
    });

    socket.on("message", ({ room, message }) => {
      io.to(room).emit("message", { user: socket.id, message });
    });

    socket.on("disconnect", () => {
      console.log("❌ User disconnected:", socket.id);
    });
  });
};
