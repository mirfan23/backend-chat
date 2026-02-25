const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

let users = {}; // { socketId: username }
let messages = {}; // { roomId: [ {sender, text} ] }

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // LOGIN
  socket.on("login", (username) => {
    users[socket.id] = username;
    io.emit("userList", Object.values(users));
  });

  // JOIN ROOM
  socket.on("joinRoom", (roomId) => {
    socket.join(roomId);

    if (!messages[roomId]) {
      messages[roomId] = [];
    }

    socket.emit("roomMessages", messages[roomId]);
  });

  // SEND MESSAGE
  socket.on("sendMessage", ({ roomId, sender, text }) => {
    const message = { sender, text };

    if (!messages[roomId]) {
      messages[roomId] = [];
    }

    messages[roomId].push(message);

    io.to(roomId).emit("newMessage", message);
  });

  // DISCONNECT
  socket.on("disconnect", () => {
    delete users[socket.id];
    io.emit("userList", Object.values(users));
    console.log("User disconnected:", socket.id);
  });
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});

app.get("/", (req, res) => {
    res.send("Server is running 🚀");
});
  
