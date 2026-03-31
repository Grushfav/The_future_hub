import { Router } from "express";
import multer from "multer";
import * as fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { db } from "./db.js";
import {
  login,
  requireAuth,
  signToken,
} from "./auth.js";

export function apiRoutes() {
  const r = Router();

  const uploadRoot = path.resolve(process.cwd(), "uploads");
  fs.mkdirSync(uploadRoot, { recursive: true });

  const storage = multer.diskStorage({
    destination: (req, _file, cb) => {
      cb(null, uploadRoot);
    },
    filename: (req, file, cb) => {
      const userId = req.user?.id ? String(req.user.id) : "unknown";
      const field = file.fieldname || "file";
      const ext = path.extname(file.originalname) || "";
      cb(null, `${userId}_${field}_${Date.now()}${ext}`);
    },
  });

  const mediaUpload = multer({
    storage,
    limits: { fileSize: 60 * 1024 * 1024 }, // ~60MB max per file
    fileFilter: (req, file, cb) => {
      const field = file.fieldname;
      const okPhoto = field === "photo" && file.mimetype.startsWith("image/");
      const okVideo = field === "video" && file.mimetype.startsWith("video/");
      const okResume =
        field === "resume" &&
        (file.mimetype === "application/pdf" ||
          file.originalname.toLowerCase().endsWith(".pdf"));
      if (okPhoto || okVideo || okResume) return cb(null, true);
      cb(new Error("Invalid file type for upload."));
    },
  });

  r.post("/auth/login", (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: "email and password required" });
    }
    const result = login(email, password);
    if (!result) return res.status(401).json({ error: "Invalid credentials" });
    res.json(result);
  });

  r.post("/auth/register", (req, res) => {
    const { email, password, role } = req.body || {};
    if (!email || !password || !role) {
      return res.status(400).json({ error: "email, password, role required" });
    }
    if (!["student", "mentor", "organization"].includes(role)) {
      return res.status(400).json({ error: "invalid role" });
    }
    try {
      const hash = bcrypt.hashSync(password, 10);
      const ins = db.prepare(
        "INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)"
      );
      const info = ins.run(email, hash, role);
      const user = {
        id: Number(info.lastInsertRowid),
        email,
        role,
      };
      db.prepare(
        `INSERT INTO profiles (user_id, bio, organization, video_url, resume_path, industry, photo_url, campus, major_minor, enrollment, start_year)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(user.id, "", "", null, null, "", null, null, null, null, null);
      res.status(201).json({ user, token: signToken(user) });
    } catch (e) {
      if (String(e).includes("UNIQUE")) {
        return res.status(409).json({ error: "Email already registered" });
      }
      throw e;
    }
  });

  r.get("/auth/me", requireAuth, (req, res) => {
    const profile = db
      .prepare("SELECT * FROM profiles WHERE user_id = ?")
      .get(req.user.id);
    res.json({ user: req.user, profile: profile || null });
  });

  r.get("/mentors", (req, res) => {
    const industry = (req.query.industry || "").trim().toLowerCase();
    let rows;
    if (industry) {
      rows = db
        .prepare(
          `SELECT u.id, u.email, p.bio, p.organization, p.video_url, p.industry, p.photo_url
           FROM users u
           JOIN profiles p ON p.user_id = u.id
           WHERE u.role = 'mentor' AND LOWER(p.industry) LIKE ?`
        )
        .all(`%${industry}%`);
    } else {
      rows = db
        .prepare(
          `SELECT u.id, u.email, p.bio, p.organization, p.video_url, p.industry, p.photo_url
           FROM users u
           JOIN profiles p ON p.user_id = u.id
           WHERE u.role = 'mentor'`
        )
        .all();
    }
    res.json(rows);
  });

  r.post(
    "/profile/media",
    requireAuth,
    mediaUpload.fields([
      { name: "photo", maxCount: 1 },
      { name: "video", maxCount: 1 },
      { name: "resume", maxCount: 1 },
    ]),
    (req, res) => {
      const photoFile = req.files?.photo?.[0] || null;
      const videoFile = req.files?.video?.[0] || null;
      const resumeFile = req.files?.resume?.[0] || null;

      const photo_url = photoFile ? `/uploads/${photoFile.filename}` : null;
      const video_url = videoFile ? `/uploads/${videoFile.filename}` : null;
      const resume_path = resumeFile ? `/uploads/${resumeFile.filename}` : null;

      res.json({ photo_url, video_url, resume_path });
    }
  );

  r.get("/trends", (_req, res) => {
    const rows = db.prepare("SELECT * FROM trends ORDER BY industry_name").all();
    res.json(rows);
  });

  r.get("/listings", (_req, res) => {
    const rows = db
      .prepare(
        `SELECT l.*, p.organization as org_name
         FROM listings l
         JOIN profiles p ON p.user_id = l.org_id
         ORDER BY l.date_posted DESC`
      )
      .all();
    res.json(rows);
  });

  r.post("/messages", requireAuth, (req, res) => {
    const { receiver_id, content } = req.body || {};
    const rid = Number(receiver_id);
    if (!rid || !content) {
      return res.status(400).json({ error: "receiver_id and content required" });
    }
    const info = db
      .prepare(
        `INSERT INTO messages (sender_id, receiver_id, content, timestamp)
         VALUES (?, ?, ?, ?)`
      )
      .run(req.user.id, rid, String(content), new Date().toISOString());
    res.status(201).json({ id: Number(info.lastInsertRowid) });
  });

  r.get("/messages", requireAuth, (req, res) => {
    const otherId = req.query.with ? Number(req.query.with) : null;
    if (!otherId) {
      return res.status(400).json({ error: "with=userId required" });
    }
    const uid = req.user.id;
    const rows = db
      .prepare(
        `SELECT * FROM messages
         WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
         ORDER BY timestamp ASC`
      )
      .all(uid, otherId, otherId, uid);
    res.json(rows);
  });

  r.post("/feedback", requireAuth, (req, res) => {
    const { rating, message } = req.body || {};
    const rNum = Number(rating);
    if (!Number.isFinite(rNum) || rNum < 1 || rNum > 5) {
      return res.status(400).json({ error: "rating must be 1-5" });
    }
    const msg = message == null ? null : String(message).trim();
    const info = db
      .prepare(
        `INSERT INTO feedback (user_id, rating, message, created_at)
         VALUES (?, ?, ?, ?)`
      )
      .run(req.user.id, rNum, msg && msg.length ? msg : null, new Date().toISOString());
    res.status(201).json({ id: Number(info.lastInsertRowid) });
  });

  r.post("/listings", requireAuth, (req, res) => {
    if (req.user.role !== "organization") {
      return res.status(403).json({ error: "Organizations only" });
    }
    const { type, title, description } = req.body || {};
    if (!type || !title) {
      return res.status(400).json({ error: "type and title required" });
    }
    const date_posted = new Date().toISOString().slice(0, 10);
    const info = db
      .prepare(
        `INSERT INTO listings (org_id, type, title, description, date_posted)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(req.user.id, type, title, description || "", date_posted);
    res.status(201).json({ id: Number(info.lastInsertRowid) });
  });

  r.patch("/profile", requireAuth, (req, res) => {
    const {
      bio,
      organization,
      video_url,
      industry,
      resume_path,
      photo_url,
      campus,
      major_minor,
      enrollment,
      start_year,
    } = req.body || {};
    const existing = db
      .prepare("SELECT user_id FROM profiles WHERE user_id = ?")
      .get(req.user.id);
    if (!existing) {
      db.prepare(
        `INSERT INTO profiles (user_id, bio, organization, video_url, resume_path, industry, photo_url, campus, major_minor, enrollment, start_year)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        req.user.id,
        bio ?? "",
        organization ?? "",
        video_url ?? null,
        resume_path ?? null,
        industry ?? "",
        photo_url ?? null,
        campus ?? null,
        major_minor ?? null,
        enrollment ?? null,
        start_year ?? null
      );
    } else {
      db.prepare(
        `UPDATE profiles SET
          bio = COALESCE(?, bio),
          organization = COALESCE(?, organization),
          video_url = COALESCE(?, video_url),
          resume_path = COALESCE(?, resume_path),
          industry = COALESCE(?, industry),
          photo_url = COALESCE(?, photo_url),
          campus = COALESCE(?, campus),
          major_minor = COALESCE(?, major_minor),
          enrollment = COALESCE(?, enrollment),
          start_year = COALESCE(?, start_year)
         WHERE user_id = ?`
      ).run(
        bio ?? null,
        organization ?? null,
        video_url ?? null,
        resume_path ?? null,
        industry ?? null,
        photo_url ?? null,
        campus ?? null,
        major_minor ?? null,
        enrollment ?? null,
        start_year ?? null,
        req.user.id
      );
    }
    const profile = db
      .prepare("SELECT * FROM profiles WHERE user_id = ?")
      .get(req.user.id);
    res.json(profile);
  });

  r.get("/users/search", requireAuth, (req, res) => {
    if (req.user.role !== "organization") {
      return res.status(403).json({ error: "Organizations only" });
    }
    const q = (req.query.q || "").trim().toLowerCase();
    let rows;
    if (q) {
      rows = db
        .prepare(
          `SELECT u.id, u.email, p.bio, p.industry, p.organization, p.campus, p.major_minor
           FROM users u
           JOIN profiles p ON p.user_id = u.id
           WHERE u.role = 'student' AND (
             LOWER(p.industry) LIKE ? OR LOWER(p.bio) LIKE ? OR LOWER(u.email) LIKE ?
             OR LOWER(IFNULL(p.campus,'')) LIKE ? OR LOWER(IFNULL(p.major_minor,'')) LIKE ?
           )`
        )
        .all(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
    } else {
      rows = db
        .prepare(
          `SELECT u.id, u.email, p.bio, p.industry, p.organization, p.campus, p.major_minor
           FROM users u
           JOIN profiles p ON p.user_id = u.id
           WHERE u.role = 'student'`
        )
        .all();
    }
    res.json(rows);
  });

  r.get("/mentor/requests", requireAuth, (req, res) => {
    if (req.user.role !== "mentor") {
      return res.status(403).json({ error: "Mentors only" });
    }
    const rows = db
      .prepare(
        `SELECT m.* FROM messages m
         WHERE m.receiver_id = ? AND m.content LIKE '[mentor-request]%'
         ORDER BY m.timestamp DESC`
      )
      .all(req.user.id);
    res.json(rows);
  });

  return r;
}
