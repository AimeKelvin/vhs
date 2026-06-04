DROP DATABASE IF EXISTS VRS;
CREATE DATABASE VRS;
USE VRS;

CREATE TABLE users (
  userId INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(80) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  gender ENUM('male', 'female') NOT NULL,
  role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE vehicles (
  vehicleId INT AUTO_INCREMENT PRIMARY KEY,
  plate_number VARCHAR(40) NOT NULL UNIQUE,
  brand VARCHAR(80) NOT NULL,
  model VARCHAR(80) NOT NULL,
  year INT NOT NULL,
  vehicle_type VARCHAR(80) NOT NULL,
  purchase_price DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  status ENUM('available', 'unavailable', 'maintenance') NOT NULL DEFAULT 'available',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE customers (
  customerId INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  national_ID VARCHAR(40) NOT NULL UNIQUE,
  phone VARCHAR(30) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  address VARCHAR(180) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_customers_user
    FOREIGN KEY (userId) REFERENCES users(userId)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

CREATE TABLE reservation_rentals (
  reserveId INT AUTO_INCREMENT PRIMARY KEY,
  customerId INT NOT NULL,
  vehicleId INT NOT NULL,
  recordedBy INT NOT NULL,
  reservation_date DATE NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  return_date DATE NOT NULL,
  reservation_status ENUM('reserved', 'in_use', 'completed', 'cancelled') NOT NULL DEFAULT 'reserved',
  rental_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  rental_status ENUM('waiting', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'waiting',
  notes VARCHAR(255) NULL,
  cancelled_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_reservation_customer
    FOREIGN KEY (customerId) REFERENCES customers(customerId)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_reservation_vehicle
    FOREIGN KEY (vehicleId) REFERENCES vehicles(vehicleId)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT fk_reservation_user
    FOREIGN KEY (recordedBy) REFERENCES users(userId)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT chk_dates
    CHECK (start_date <= end_date AND start_date <= return_date)
);

-- Admin password is: admin123
INSERT INTO users (username, password, gender, role)
VALUES (
  'admin',
  '$2b$10$hSQvaiCcTbpwWa.DAgz.ZObG3PteHXArNr0kl7HaiIq8DhjcoKeAW',
  'male',
  'admin'
);

INSERT INTO vehicles (plate_number, brand, model, year, vehicle_type, purchase_price, status)
VALUES
('RAB 102A', 'Toyota', 'RAV4', 2021, 'SUV', 28000.00, 'available'),
('RAD 401B', 'Hyundai', 'Tucson', 2022, 'SUV', 31000.00, 'available'),
('RAE 224C', 'Mercedes-Benz', 'C-Class', 2020, 'Sedan', 42000.00, 'available'),
('RAC 510D', 'Nissan', 'Patrol', 2019, '4x4', 39000.00, 'maintenance');
