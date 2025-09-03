import express from "express";
import { pool, testConnection } from "./database.js";

const app = express();
app.use(express.json()); // ✅ put before routes

testConnection();

async function main() {
  try {
    // Create students table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        age INT,
        grade VARCHAR(10)
      )
    `);
    console.log("✅ Students table ready.");

    // Insert dummy data
    await pool.query(
      `INSERT INTO students (name, age, grade) VALUES ?`,
      [
        [
          ["Alice", 20, "A"],
          ["Bob", 22, "B"],
          ["Charlie", 21, "A"],
        ],
      ]
    );

    console.log("✅ Dummy data inserted.");

    // Fetch students
    const [rows] = await pool.query("SELECT * FROM students");
    console.log("📚 Student Records:", rows);
  } catch (err) {
    console.error("❌ Error:", err);
  }
  // ❌ Don't close pool here, keep it alive for API requests
}

main();

// API Routes
app.get("/api/students", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM students");
    res.json(rows);
  } catch (err) {
    console.error("❌ Error:", err);
    res.status(500).send("Server error");
  }
});

app.post("/api/students", async (req, res) => {
  try {
    const { name, age, grade } = req.body;
    const [result] = await pool.query(
      `INSERT INTO students (name, age, grade) VALUES (?, ?, ?)`,
      [name, age, grade]
    );
    res.status(201).json({ id: result.insertId, name, age, grade });
  } catch (err) {
    console.error("❌ Error:", err);
    res.status(500).send("Server error");
  }
});

// detail route
app.get("/api/students/:id", async (req, res) => {
  try {
    const { id } = req.params;  
    const [rows] = await pool.query("SELECT * FROM students WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).send("Student not found");
    }
    res.json(rows[0]);
    } catch (err) {
    console.error("❌ Error:", err);
    res.status(500).send("Server error");
  }
});
// update route
app.put("/api/students/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, age, grade } = req.body;
    const [result] = await pool.query(
        `UPDATE students SET name = ?, age = ?, grade = ? WHERE id = ?`,
        [name, age, grade, id]
    );  
    if (result.affectedRows === 0) {
      return res.status(404).send("Student not found");
    }
    res.send("Student updated successfully");
  } catch (err) {
    console.error("❌ Error:", err);
    res.status(500).send("Server error");
  }
});
// delete route
app.delete("/api/students/:id", async (req, res) => {
  try {     
    const { id } = req.params;
    const [result] = await pool.query(
        `DELETE FROM students WHERE id = ?`,
        [id]
    );  
    if (result.affectedRows === 0) {
      return res.status(404).send("Student not found");
    }   
    res.send("Student deleted successfully");
    } catch (err) {
    console.error("❌ Error:", err);
    res.status(500).send("Server error");
  }
});
app.listen(3000, () => console.log("🚀 Server is running on port 3000"));
