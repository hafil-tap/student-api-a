const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// Where we store students
const DATA_DIR = path.join(__dirname, "data");
const FILE = path.join(DATA_DIR, "students.json");

// Middleware
app.use(express.json()); // Parse JSON
app.use(cors()); // Allow frontend to access

// Make sure "data/students.json" exists
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, "[]");

// Helper: read students
function readStudents() {
  return JSON.parse(fs.readFileSync(FILE, "utf8"));
}

// Helper: save students
function saveStudents(students) {
  fs.writeFileSync(FILE, JSON.stringify(students, null, 2));
}

// ✅ Task 1: Add student (POST)
app.post("/api/students", (req, res) => {
  const { name, age, course, year, status } = req.body;

  // Validate input
  if (!name || !course || !year) {
    return res.status(400).json({ error: "Name, course, and year are required" });
  }
  if (isNaN(age) || age <= 0) {
    return res.status(400).json({ error: "Age must be greater than 0" });
  }

  const newStudent = {
    id: Date.now().toString(), // unique id
    name,
    age,
    course,
    year,
    status: status || "active",
  };

  const students = readStudents();
  students.push(newStudent);
  saveStudents(students);

  res.status(201).json(newStudent);
});

// ✅ Task 2: Get all students (GET)
app.get("/api/students", (req, res) => {
  try {
    res.json(readStudents());
  } catch {
    res.status(500).json({ error: "Could not read student records" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
