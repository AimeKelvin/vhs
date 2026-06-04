import { pool } from "../config/db.js";
import { requiredFields } from "../utils/validators.js";
import { refreshVehicleStatuses } from "../utils/statusSync.js";

function cleanVehicleStatus(status) {
  if (status === "maintenance") {
    return "maintenance";
  }

  return "available";
}

export async function getAvailableVehicles(req, res) {
  await refreshVehicleStatuses();

  const [rows] = await pool.query(
    `SELECT * FROM vehicles
     WHERE status = 'available'
     ORDER BY vehicleId DESC`
  );

  return res.json({ data: rows });
}

export async function getVehicles(req, res) {
  await refreshVehicleStatuses();

  const [rows] = await pool.query(
    `SELECT * FROM vehicles
     ORDER BY vehicleId DESC`
  );

  return res.json({ data: rows });
}

export async function getVehicle(req, res) {
  await refreshVehicleStatuses();

  const [rows] = await pool.query(
    `SELECT * FROM vehicles
     WHERE vehicleId = ?`,
    [req.params.id]
  );

  if (!rows[0]) {
    return res.status(404).json({ message: "Vehicle not found" });
  }

  return res.json({ data: rows[0] });
}

export async function createVehicle(req, res) {
  const error = requiredFields(req.body, [
    "plate_number",
    "brand",
    "model",
    "year",
    "vehicle_type",
    "purchase_price"
  ]);

  if (error) {
    return res.status(400).json({ message: error });
  }

  const status = cleanVehicleStatus(req.body.status);

  const [result] = await pool.query(
    `INSERT INTO vehicles
     (plate_number, brand, model, year, vehicle_type, purchase_price, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      req.body.plate_number,
      req.body.brand,
      req.body.model,
      req.body.year,
      req.body.vehicle_type,
      req.body.purchase_price,
      status
    ]
  );

  return res.status(201).json({ message: "Vehicle created", vehicleId: result.insertId });
}

export async function updateVehicle(req, res) {
  const error = requiredFields(req.body, [
    "plate_number",
    "brand",
    "model",
    "year",
    "vehicle_type",
    "purchase_price"
  ]);

  if (error) {
    return res.status(400).json({ message: error });
  }

  const status = cleanVehicleStatus(req.body.status);

  const [result] = await pool.query(
    `UPDATE vehicles
     SET plate_number = ?, brand = ?, model = ?, year = ?, vehicle_type = ?,
         purchase_price = ?, status = ?
     WHERE vehicleId = ?`,
    [
      req.body.plate_number,
      req.body.brand,
      req.body.model,
      req.body.year,
      req.body.vehicle_type,
      req.body.purchase_price,
      status,
      req.params.id
    ]
  );

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Vehicle not found" });
  }

  await refreshVehicleStatuses();

  return res.json({ message: "Vehicle updated" });
}

export async function deleteVehicle(req, res) {
  const [result] = await pool.query(
    `DELETE FROM vehicles
     WHERE vehicleId = ?`,
    [req.params.id]
  );

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Vehicle not found" });
  }

  return res.json({ message: "Vehicle deleted" });
}
