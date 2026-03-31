import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import bcrypt from "bcryptjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "..", "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, "hub.db");

export const db = new Database(dbPath);

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('student','mentor','organization'))
    );
    CREATE TABLE IF NOT EXISTS profiles (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      bio TEXT,
      organization TEXT,
      video_url TEXT,
      resume_path TEXT,
      industry TEXT
    );
    CREATE TABLE IF NOT EXISTS listings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      date_posted TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      receiver_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      content TEXT NOT NULL,
      timestamp TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS trends (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      industry_name TEXT NOT NULL,
      growth_indicator REAL NOT NULL,
      report_summary TEXT
    );

    CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      message TEXT,
      created_at TEXT NOT NULL
    );
  `);
  const profileMigrations = [
    "photo_url",
    "campus",
    "major_minor",
    "enrollment",
    "start_year",
  ];
  for (const col of profileMigrations) {
    const cols = db.prepare("PRAGMA table_info(profiles)").all();
    if (!cols.some((c) => c.name === col)) {
      db.exec(`ALTER TABLE profiles ADD COLUMN ${col} TEXT`);
    }
  }
}

export function seed() {
  const count = db.prepare("SELECT COUNT(*) as c FROM users").get();
  const needsUsers = count.c === 0;

  // Remove older demo mentors that used the default placeholder video.
  db.prepare("DELETE FROM users WHERE email IN (?, ?)").run(
    "mentor.maria@health.org",
    "mentor.alex@energy.bb"
  );

  if (needsUsers) {

  const hash = bcrypt.hashSync("demo", 10);
  const insertUser = db.prepare(
    "INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)"
  );
  const insertProfile = db.prepare(
    `INSERT INTO profiles (user_id, bio, organization, video_url, resume_path, industry, photo_url, campus, major_minor, enrollment, start_year)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const s1 = insertUser.run("student@uwi.edu", hash, "student");
  insertProfile.run(
    s1.lastInsertRowid,
    "Final-year Computer Science student passionate about Caribbean tech.",
    "",
    null,
    null,
    "Technology",
    null,
    "UWI Mona",
    "Computer Science / Mathematics minor",
    "full_time",
    "2022"
  );

  const m1 = insertUser.run("mentor.james@industry.com", hash, "mentor");
  insertProfile.run(
    m1.lastInsertRowid,
    "Senior product lead helping students bridge into industry.",
    "Caribbean FinTech Alliance",
    "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    null,
    "Finance",
    "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop&q=80",
    null,
    null,
    null,
    null
  );

  const o1 = insertUser.run("hr@caribtech.io", hash, "organization");
  insertProfile.run(
    o1.lastInsertRowid,
    "We hire interns and new grads across the region.",
    "CaribTech IO",
    null,
    null,
    "Technology",
    null,
    null,
    null,
    null,
    null
  );

  const orgId = o1.lastInsertRowid;
  const insListing = db.prepare(
    `INSERT INTO listings (org_id, type, title, description, date_posted) VALUES (?, ?, ?, ?, ?)`
  );
  const today = new Date().toISOString().slice(0, 10);
  insListing.run(orgId, "internship", "Software Intern — Mona", "6-month placement; hybrid.", today);
  insListing.run(orgId, "workshop", "Interview Skills Lab", "Half-day virtual workshop.", today);

  }

  // Keep prototype content current even if users already exist.
  db.prepare("DELETE FROM trends").run();
  const insTrend = db.prepare(
    `INSERT INTO trends (industry_name, growth_indicator, report_summary) VALUES (?, ?, ?)`
  );
  insTrend.run(
    "AI-Powered Workplaces",
    15.2,
    "Employers expect digital fluency, AI literacy, and automation awareness. Roles in data science, AI ethics, machine learning ops, and prompt engineering are surging."
  );
  insTrend.run(
    "Transferable Skills Over Degrees",
    12.4,
    "Employers prioritize problem-solving, communication, and adaptability over academic titles. Microcredentials and skill badges are gaining traction."
  );
  insTrend.run(
    "Remote & Hybrid Work Strategies",
    10.8,
    "Students must learn virtual collaboration, asynchronous communication, and self-management. Tools like Slack, Notion, and Trello are now essential."
  );
  insTrend.run(
    "Sustainability & Ethics",
    14.1,
    "Green jobs and ESG roles are expanding. Certifications in sustainable business, climate finance, and ethical AI are increasingly in demand."
  );
}
