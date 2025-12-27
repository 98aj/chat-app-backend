import bcrypt from "bcrypt";
import { pool } from "../db.js";

export default async function register(req, res) {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: "All fields are required." });
  }

  try {
    // Check if email already exists
    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ message: "Email already in use." });
    }

    // Hash the password
    const hashPassword = await bcrypt.hash(password, 10);

    // Insert user into database
    const user = await pool.query(
      `INSERT INTO users (username, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, username, email`,
      [username, email, hashPassword]
    );

    res.status(201).json(user.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong, please try again." });
  }
}
