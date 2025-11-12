import http from "http";
import { app } from "./app.js";
import { connectDB } from "./config/config.js";
import { Server } from "socket.io";
import dotenv from "dotenv";
import { setupSocket } from "./sockets/chatSocket.js";
dotenv.config();

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL, credentials: true } });
setupSocket(io);

connectDB();

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
