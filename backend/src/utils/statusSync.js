import { pool } from "../config/db.js";

export function reservationStatusCase(alias = "rr") {
  return `CASE
    WHEN ${alias}.cancelled_at IS NOT NULL THEN 'cancelled'
    WHEN CURDATE() > ${alias}.return_date THEN 'completed'
    WHEN CURDATE() BETWEEN ${alias}.start_date AND ${alias}.return_date THEN 'in_use'
    ELSE 'reserved'
  END`;
}

export function rentalStatusCase(alias = "rr") {
  return `CASE
    WHEN ${alias}.cancelled_at IS NOT NULL THEN 'cancelled'
    WHEN CURDATE() > ${alias}.return_date THEN 'completed'
    WHEN CURDATE() BETWEEN ${alias}.start_date AND ${alias}.return_date THEN 'in_progress'
    ELSE 'waiting'
  END`;
}

export async function refreshRentalStatuses(connection = pool) {
  await connection.query(
    `UPDATE reservation_rentals
     SET reservation_status = CASE
       WHEN cancelled_at IS NOT NULL THEN 'cancelled'
       WHEN CURDATE() > return_date THEN 'completed'
       WHEN CURDATE() BETWEEN start_date AND return_date THEN 'in_use'
       ELSE 'reserved'
     END,
     rental_status = CASE
       WHEN cancelled_at IS NOT NULL THEN 'cancelled'
       WHEN CURDATE() > return_date THEN 'completed'
       WHEN CURDATE() BETWEEN start_date AND return_date THEN 'in_progress'
       ELSE 'waiting'
     END`
  );
}

export async function refreshVehicleStatuses(connection = pool) {
  await refreshRentalStatuses(connection);

  await connection.query(
    `UPDATE vehicles v
     SET v.status = CASE
       WHEN v.status = 'maintenance' THEN 'maintenance'
       WHEN EXISTS (
         SELECT 1
         FROM reservation_rentals rr
         WHERE rr.vehicleId = v.vehicleId
           AND rr.cancelled_at IS NULL
           AND CURDATE() <= rr.return_date
       ) THEN 'unavailable'
       ELSE 'available'
     END`
  );
}
