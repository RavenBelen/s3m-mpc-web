import dotenv from "dotenv";
import express from "express";
import ticketsHandler from "../api/tickets.js";

dotenv.config({ path: ".env.local" });

const app = express();
const port = Number(process.env.API_PORT || 3001);

app.use(express.json({ limit: "20kb" }));
app.all("/api/tickets", ticketsHandler);
app.listen(port, "127.0.0.1", () => {
  console.log(`Local ticket API listening at http://127.0.0.1:${port}`);
});
