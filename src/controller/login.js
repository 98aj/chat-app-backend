import { pool } from "../db.js";
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'

export default async function login(req, res) {
    const {username, password} =  req.body

    if (!username || !password) {
    return res.status(400).json({ message: "username and password are required." });
  }
  try {
    const result = await pool.query("SELECT * FROM users WHERE username = $1", [username]);

    if (result.rows.length === 0) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const user = result.rows[0];

    // 3️⃣ Compare passwords
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    // 4️⃣ Generate JWT
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET, // make sure you have JWT_SECRET in .env
      { expiresIn: "1d" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error, please try again." });
  }
}