import express from "express";
import type { Request, Response } from "express";
import cors from "cors";
import fs from "fs";
import { spawn } from "child_process";
import { exec } from "child_process";
exec("ollama run llama3 \"hello\"", () => {});


const app = express();
app.use(cors());
app.use(express.json());

const NOTES_FILE = "./notes.json";

// Save note
app.post("/api/notes", (req: Request, res: Response) => {
  const notes = JSON.parse(fs.readFileSync(NOTES_FILE, "utf8"));
  notes.push({ text: req.body.text, date: new Date() });
  fs.writeFileSync(NOTES_FILE, JSON.stringify(notes, null, 2));
  res.send({ success: true });
});

// Get notes
app.get("/api/notes", (req: Request, res: Response) => {
  const notes = JSON.parse(fs.readFileSync(NOTES_FILE, "utf8"));
  res.send(notes);
});

// Ask AI
app.post("/api/ai", async (req: Request, res: Response) => {
  const prompt = req.body.prompt;

  res.setHeader("Content-Type", "text/plain; charset=utf-8");

  const ollama = spawn("ollama", ["run", "llama3"]);

  ollama.stdin.write(prompt);
  ollama.stdin.end();

  ollama.stdout.on("data", (chunk) => {
    const text = chunk.toString();
    console.log(text);
    res.write(text); // send partial response to frontend
  });

  ollama.on("close", () => {
    res.end();
  });
});


app.listen(5000, () => console.log("✅ Backend running on http://localhost:5000"));
