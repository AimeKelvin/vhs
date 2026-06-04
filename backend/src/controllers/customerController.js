import { pool } from "../config/db.js";

export async function getCustomers(req, res) {
  const [rows] = await pool.query(
    `SELECT
       c.customerId,
       c.full_name,
       c.national_ID,
       c.phone,
       c.email,
       c.address,
       c.created_at,
       u.userId,
       u.username,
       u.gender,
       u.role
     FROM customers c
     JOIN users u ON c.userId = u.userId
     WHERE u.role = 'customer'
     ORDER BY c.customerId DESC`
  );

  return res.json({ data: rows });
}
