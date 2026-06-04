import bcrypt from "bcryptjs";
import { pool } from "../config/db.js";
import { requiredFields } from "../utils/validators.js";

function publicUser(user) {
  return {
    userId: user.userId,
    username: user.username,
    gender: user.gender,
    role: user.role
  };
}

export async function registerCustomer(req, res) {
  const error = requiredFields(req.body, [
    "username",
    "password",
    "gender",
    "full_name",
    "national_ID",
    "phone",
    "email",
    "address"
  ]);

  if (error) {
    return res.status(400).json({ message: error });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    const [userResult] = await connection.query(
      `INSERT INTO users (username, password, gender, role)
       VALUES (?, ?, ?, 'customer')`,
      [req.body.username, hashedPassword, req.body.gender]
    );

    await connection.query(
      `INSERT INTO customers
       (userId, full_name, national_ID, phone, email, address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userResult.insertId,
        req.body.full_name,
        req.body.national_ID,
        req.body.phone,
        req.body.email,
        req.body.address
      ]
    );

    await connection.commit();

    return res.status(201).json({ message: "Account created successfully" });
  } catch (error) {
    await connection.rollback();

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Username, national ID, or email already exists" });
    }

    throw error;
  } finally {
    connection.release();
  }
}

export async function login(req, res) {
  const error = requiredFields(req.body, ["username", "password"]);

  if (error) {
    return res.status(400).json({ message: error });
  }

  const [rows] = await pool.query(
    `SELECT userId, username, password, gender, role
     FROM users
     WHERE username = ?`,
    [req.body.username]
  );

  const user = rows[0];

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const isValid = await bcrypt.compare(req.body.password, user.password);

  if (!isValid) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  req.session.user = publicUser(user);

  return res.json({ message: "Login successful", user: req.session.user });
}

export async function me(req, res) {
  if (!req.session.user) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  return res.json({ user: req.session.user });
}

export async function logout(req, res) {
  req.session.destroy(() => {
    res.clearCookie("vrs.sid");
    return res.json({ message: "Logged out successfully" });
  });
}
