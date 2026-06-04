import { pool } from "../config/db.js";
import { daysBetween, requiredFields } from "../utils/validators.js";
import { refreshRentalStatuses, refreshVehicleStatuses } from "../utils/statusSync.js";

async function getCustomerByUserId(userId) {
  const [rows] = await pool.query(
    `SELECT * FROM customers
     WHERE userId = ?`,
    [userId]
  );

  return rows[0];
}

async function hasVehicleConflict(connection, vehicleId, startDate, returnDate) {
  const [rows] = await connection.query(
    `SELECT reserveId
     FROM reservation_rentals
     WHERE vehicleId = ?
       AND cancelled_at IS NULL
       AND start_date <= ?
       AND return_date >= ?
     LIMIT 1`,
    [vehicleId, returnDate, startDate]
  );

  return rows.length > 0;
}

export async function createRental(req, res) {
  const error = requiredFields(req.body, [
    "vehicleId",
    "start_date",
    "end_date",
    "return_date"
  ]);

  if (error) {
    return res.status(400).json({ message: error });
  }

  const startDate = new Date(req.body.start_date);
  const endDate = new Date(req.body.end_date);
  const returnDate = new Date(req.body.return_date);

  if (endDate < startDate) {
    return res.status(400).json({ message: "End date cannot be before start date" });
  }

  if (returnDate < startDate) {
    return res.status(400).json({ message: "Return date cannot be before start date" });
  }

  const customer = await getCustomerByUserId(req.session.user.userId);

  if (!customer) {
    return res.status(404).json({ message: "Customer profile not found" });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    await refreshVehicleStatuses(connection);

    const [vehicleRows] = await connection.query(
      `SELECT * FROM vehicles
       WHERE vehicleId = ?
       FOR UPDATE`,
      [req.body.vehicleId]
    );

    const vehicle = vehicleRows[0];

    if (!vehicle) {
      await connection.rollback();
      return res.status(404).json({ message: "Vehicle not found" });
    }

    if (vehicle.status === "maintenance") {
      await connection.rollback();
      return res.status(409).json({ message: "Vehicle is under maintenance" });
    }

    if (vehicle.status === "unavailable") {
      await connection.rollback();
      return res.status(409).json({ message: "Vehicle already has a reserved or active rental" });
    }

    const hasConflict = await hasVehicleConflict(
      connection,
      vehicle.vehicleId,
      req.body.start_date,
      req.body.return_date
    );

    if (hasConflict) {
      await connection.rollback();
      return res.status(409).json({ message: "Vehicle is already reserved for these dates" });
    }

    const numberOfDays = daysBetween(req.body.start_date, req.body.return_date);
    const dailyFee = Number(vehicle.purchase_price) * 0.01;
    const rentalFee = dailyFee * numberOfDays;

    const [result] = await connection.query(
      `INSERT INTO reservation_rentals
       (customerId, vehicleId, recordedBy, reservation_date, start_date, end_date,
        return_date, rental_fee, notes)
       VALUES (?, ?, ?, CURDATE(), ?, ?, ?, ?, ?)`,
      [
        customer.customerId,
        vehicle.vehicleId,
        req.session.user.userId,
        req.body.start_date,
        req.body.end_date,
        req.body.return_date,
        rentalFee,
        req.body.notes || null
      ]
    );

    await refreshVehicleStatuses(connection);
    await connection.commit();

    return res.status(201).json({
      message: "Vehicle reserved successfully",
      reserveId: result.insertId,
      rental_fee: rentalFee
    });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function getMyRentals(req, res) {
  const customer = await getCustomerByUserId(req.session.user.userId);

  if (!customer) {
    return res.status(404).json({ message: "Customer profile not found" });
  }

  await refreshVehicleStatuses();

  const [rows] = await pool.query(
    `SELECT rr.*, v.plate_number, v.brand, v.model, v.vehicle_type, v.purchase_price
     FROM reservation_rentals rr
     JOIN vehicles v ON rr.vehicleId = v.vehicleId
     WHERE rr.customerId = ?
     ORDER BY rr.created_at DESC`,
    [customer.customerId]
  );

  return res.json({ data: rows });
}

export async function cancelMyRental(req, res) {
  const customer = await getCustomerByUserId(req.session.user.userId);

  if (!customer) {
    return res.status(404).json({ message: "Customer profile not found" });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();
    await refreshVehicleStatuses(connection);

    const [rentalRows] = await connection.query(
      `SELECT * FROM reservation_rentals
       WHERE reserveId = ? AND customerId = ?
       FOR UPDATE`,
      [req.params.id, customer.customerId]
    );

    const rental = rentalRows[0];

    if (!rental) {
      await connection.rollback();
      return res.status(404).json({ message: "Rental not found" });
    }

    if (rental.cancelled_at) {
      await connection.rollback();
      return res.status(400).json({ message: "This rental is already cancelled" });
    }

    if (new Date() > new Date(rental.return_date)) {
      await connection.rollback();
      return res.status(400).json({ message: "Completed rentals cannot be cancelled" });
    }

    await connection.query(
      `UPDATE reservation_rentals
       SET cancelled_at = CURRENT_TIMESTAMP,
           reservation_status = 'cancelled',
           rental_status = 'cancelled'
       WHERE reserveId = ?`,
      [rental.reserveId]
    );

    await refreshVehicleStatuses(connection);
    await connection.commit();

    return res.json({ message: "Rental cancelled" });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function getAllRentals(req, res) {
  await refreshVehicleStatuses();

  const [rows] = await pool.query(
    `SELECT rr.*, c.full_name, c.national_ID, c.phone, c.email,
            v.plate_number, v.brand, v.model, v.vehicle_type,
            u.username AS recorded_by_username
     FROM reservation_rentals rr
     JOIN customers c ON rr.customerId = c.customerId
     JOIN vehicles v ON rr.vehicleId = v.vehicleId
     JOIN users u ON rr.recordedBy = u.userId
     ORDER BY rr.created_at DESC`
  );

  return res.json({ data: rows });
}

export async function getRentalReport(req, res) {
  await refreshVehicleStatuses();

  const [rows] = await pool.query(
    `SELECT
       c.full_name AS customer_fullname,
       c.national_ID AS customer_national_ID,
       c.phone AS customer_phone,
       rr.reservation_date,
       rr.start_date AS rental_date,
       rr.end_date AS rental_end_date,
       rr.reservation_status,
       rr.return_date,
       rr.rental_fee,
       rr.rental_status,
       v.plate_number,
       CONCAT(v.brand, ' ', v.model) AS vehicle_name
     FROM reservation_rentals rr
     JOIN customers c ON rr.customerId = c.customerId
     JOIN vehicles v ON rr.vehicleId = v.vehicleId
     ORDER BY rr.reservation_date DESC, rr.reserveId DESC`
  );

  return res.json({ data: rows });
}

export async function getDashboardStats(req, res) {
  await refreshVehicleStatuses();

  const [[vehicles]] = await pool.query(
    `SELECT
       COUNT(*) AS total,
       SUM(status = 'available') AS available,
       SUM(status = 'unavailable') AS unavailable,
       SUM(status = 'maintenance') AS maintenance
     FROM vehicles`
  );

  const [[customers]] = await pool.query(
    `SELECT COUNT(*) AS total
     FROM customers`
  );

  const [[rentals]] = await pool.query(
    `SELECT
       COUNT(*) AS total,
       COALESCE(SUM(rental_fee), 0) AS revenue,
       SUM(rental_status = 'in_progress') AS in_progress,
       SUM(rental_status = 'waiting') AS waiting,
       SUM(rental_status = 'completed') AS completed,
       SUM(rental_status = 'cancelled') AS cancelled
     FROM reservation_rentals`
  );

  return res.json({ vehicles, customers, rentals });
}
