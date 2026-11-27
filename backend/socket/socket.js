import { Server } from "socket.io";
import express from "express";
import http from "http";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"],
        credentials: true, // ✅ Ensures cookies/auth headers work
    },
});

const userSocketMap = {}; // Stores { userId: socketId } pairs

export const getReceiverSocketId = (receiverId) => userSocketMap[receiverId];

io.on("connection", (socket) => {
    const userId = socket.handshake.query.userId;

    if (userId) {
        // ✅ Remove previous socket connection for this user (if exists)
        if (userSocketMap[userId]) {
            delete userSocketMap[userId]; // Remove old socket reference
        }

        userSocketMap[userId] = socket.id;
        console.log(`User connected: userId = ${userId}, socketId = ${socket.id}`);
    }

    // Notify all clients about online users
    io.emit("getOnlineUsers", Object.keys(userSocketMap));

    // Handle user disconnection
    socket.on("disconnect", () => {
        if (userId) {
            delete userSocketMap[userId]; // Remove user from map
        }

        // Notify clients about updated online users
        io.emit("getOnlineUsers", Object.keys(userSocketMap));
        console.log(`User disconnected: userId = ${userId}`);
    });
});

export { app, server, io };
