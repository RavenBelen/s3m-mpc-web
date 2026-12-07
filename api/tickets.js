import mysql from "mysql2/promise";

const allowedTopics = new Set(["Membership", "Services", "Programs", "General question"]);
let pool;

function getPool() {
  if (!pool) {
    const required = ["MYSQL_HOST", "MYSQL_USER", "MYSQL_DATABASE"];
    const missing = required.filter((key) => !process.env[key]);
    if (missing.length) throw new Error(`Missing server configuration: ${missing.join(", ")}`);

    pool = mysql.createPool({
      host: process.env.MYSQL_HOST,
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
      waitForConnections: true,
      connectionLimit: 5,
      ssl: process.env.MYSQL_SSL === "true" ? {} : undefined,
    });
  }
  return pool;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

async function sendEmail({ to, subject, html, replyTo }) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: process.env.TICKETS_FROM_EMAIL, to, subject, html, reply_to: replyTo }),
  });
  if (!response.ok) throw new Error(`Email provider returned ${response.status}`);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  let body;
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
  } catch {
    return res.status(400).json({ error: "Please submit a valid message form." });
  }
  if (body.website) return res.status(200).json({ ticketNumber: "received" });

  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const topic = String(body.topic || "").trim();
  const message = String(body.message || "").trim();
  if (name.length < 2 || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !allowedTopics.has(topic) || message.length < 5 || message.length > 5000) {
    return res.status(400).json({ error: "Please check your name, email, topic, and message." });
  }

  let connection;
  let ticketNumber;
  try {
    const database = getPool();
    connection = await database.getConnection();
    const [result] = await connection.execute(
      "INSERT INTO tickets (name, email, topic, message) VALUES (?, ?, ?, ?)",
      [name, email, topic, message],
    );
    ticketNumber = `S3M-${new Date().getUTCFullYear()}-${String(result.insertId).padStart(6, "0")}`;
    await connection.execute("UPDATE tickets SET ticket_number = ? WHERE id = ?", [ticketNumber, result.insertId]);
  } catch (error) {
    console.error("Ticket database error:", error.message);
    return res.status(503).json({ error: "We could not save your message right now. Please try again later." });
  } finally {
    connection?.release();
  }

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeTopic = escapeHtml(topic);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");
  const { RESEND_API_KEY, TICKETS_FROM_EMAIL, S3M_MAIN_EMAIL } = process.env;
  if (!RESEND_API_KEY || !TICKETS_FROM_EMAIL || !S3M_MAIN_EMAIL) {
    return res.status(201).json({ ticketNumber, emailSent: false });
  }

  const emailResults = await Promise.allSettled([
    sendEmail({
      to: S3M_MAIN_EMAIL,
      replyTo: email,
      subject: `[${ticketNumber}] ${topic} — ${name}`,
      html: `<h2>New cooperative website ticket</h2><p><b>Ticket:</b> ${ticketNumber}</p><p><b>Name:</b> ${safeName}</p><p><b>Email:</b> ${safeEmail}</p><p><b>Topic:</b> ${safeTopic}</p><p>${safeMessage}</p>`,
    }),
    sendEmail({
      to: email,
      subject: `We received your message (${ticketNumber})`,
      html: `<p>Hello ${safeName},</p><p>The cooperative received your message about <b>${safeTopic}</b>.</p><p>Your ticket number is <b>${ticketNumber}</b>. Please keep it for reference.</p>`,
    }),
  ]);
  if (emailResults.some((result) => result.status === "rejected")) {
    console.error("One or more ticket emails failed:", emailResults.filter((result) => result.status === "rejected").map((result) => result.reason?.message));
  }

  return res.status(201).json({ ticketNumber, emailSent: emailResults.every((result) => result.status === "fulfilled") });
}
