import "dotenv/config";
import express from "express";
import cors from "cors";
import http from "http";
import path from "path";
import { Server } from "socket.io";
import { initSchema, seed, db } from "./db.js";
import { apiRoutes } from "./routes.js";
import { authMiddleware, verifyToken } from "./auth.js";

initSchema();
seed();

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// Serve uploaded mentor media (profile photos + intro videos).
app.use(
  "/uploads",
  express.static(path.resolve(process.cwd(), "uploads"))
);

app.use(authMiddleware);
app.use("/api", apiRoutes());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: true, credentials: true },
});

function getUserFromSocket(socket) {
  const token =
    socket.handshake.auth?.token ||
    socket.handshake.headers?.authorization?.replace?.("Bearer ", "");
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  return db
    .prepare("SELECT id, email, role FROM users WHERE id = ?")
    .get(Number(payload.sub));
}

const BOT_ID = 0;
const FAQ_REPLIES = [
  {
    keys: ["password", "login", "sign in"],
    text: "Use the Login page with a demo account (e.g. student@uwi.edu / demo) or register a new account.",
  },
  {
    keys: ["mentor", "gallery", "video"],
    text: "Browse Mentor Gallery and filter by industry. Mentors can upload a 1-minute intro via Profile (video URL).",
  },
  {
    keys: ["application", "tracker", "resume"],
    text: "Students: use Application Tracker and Resource Library for templates; mentors can review requests in Mentee Management.",
  },
  {
    keys: ["chat", "message", "dm"],
    text: "Open the floating chat, pick Platform Help for FAQs or Direct message to chat with another user ID.",
  },
];

function botReply(userMessage) {
  const lower = userMessage.toLowerCase();
  for (const f of FAQ_REPLIES) {
    if (f.keys.some((k) => lower.includes(k))) return f.text;
  }
  return "Try asking about login, mentors, applications, or chat. I am the Platform Help bot.";
}

io.on("connection", (socket) => {
  const user = getUserFromSocket(socket);
  if (!user) {
    socket.emit("error_msg", "Invalid or missing token");
    socket.disconnect();
    return;
  }

  socket.join(`user:${user.id}`);
  socket.emit("connected", { userId: user.id });

  socket.on("join_dm", (otherUserId) => {
    const oid = Number(otherUserId);
    if (!oid) return;
    socket.join(`dm:${[user.id, oid].sort((a, b) => a - b).join(":")}`);
  });

  socket.on("send_message", (payload) => {
    const { receiver_id, content, mode } = payload || {};
    if (mode === "help" || receiver_id === BOT_ID || receiver_id === "bot") {
      const ts = new Date().toISOString();
      socket.emit("message", {
        id: `bot-${Date.now()}`,
        sender_id: BOT_ID,
        receiver_id: user.id,
        content: botReply(String(content || "")),
        timestamp: ts,
        system: true,
      });
      return;
    }

    const rid = Number(receiver_id);
    if (!rid || !content) return;

    const info = db
      .prepare(
        `INSERT INTO messages (sender_id, receiver_id, content, timestamp)
         VALUES (?, ?, ?, ?)`
      )
      .run(user.id, rid, String(content), new Date().toISOString());

    const msg = {
      id: Number(info.lastInsertRowid),
      sender_id: user.id,
      receiver_id: rid,
      content: String(content),
      timestamp: new Date().toISOString(),
    };

    io.to(`user:${rid}`).emit("message", msg);
    socket.emit("message", msg);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Future Hub API + Socket.io on http://localhost:${PORT}`);
});
