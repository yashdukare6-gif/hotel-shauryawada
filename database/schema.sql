-- =============================================================
-- Hotel Shauryawada Management System - Full MySQL Schema
-- =============================================================

-- Database name is managed by environment variables (e.g., Railway 'railway' database)

-- =============================================================
-- STAFF TABLE
-- =============================================================
CREATE TABLE IF NOT EXISTS staff (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  role ENUM('Admin','Manager','Waiter','Parking Attendant') NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================================
-- TABLES INFO
-- =============================================================
CREATE TABLE IF NOT EXISTS tables_info (
  id VARCHAR(10) PRIMARY KEY,           -- e.g. T01, T02
  capacity INT NOT NULL,
  zone ENUM('Indoor','Outdoor','VIP') NOT NULL,
  status ENUM('Available','Occupied','Reserved') DEFAULT 'Available'
);

-- =============================================================
-- BOOKINGS
-- =============================================================
CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  guest_name VARCHAR(100) NOT NULL,
  phone VARCHAR(15) NOT NULL,
  booking_date DATE NOT NULL,
  booking_time TIME NOT NULL,
  guest_count INT NOT NULL,
  table_id VARCHAR(10),
  status ENUM('Pending','Confirmed','Cancelled') DEFAULT 'Pending',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (table_id) REFERENCES tables_info(id) ON DELETE SET NULL
);

-- =============================================================
-- MENU ITEMS
-- =============================================================
CREATE TABLE IF NOT EXISTS menu_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category ENUM('Starters','Main Course','Biryani','Tandoor','Drinks','Desserts') NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  image_url VARCHAR(255),
  is_available BOOLEAN DEFAULT TRUE,
  is_popular BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================================
-- ORDERS
-- =============================================================
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  table_id VARCHAR(10) NOT NULL,
  staff_id INT,
  status ENUM('Ordered','Preparing','Served','Billed') DEFAULT 'Ordered',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (table_id) REFERENCES tables_info(id),
  FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE SET NULL
);

-- =============================================================
-- ORDER ITEMS
-- =============================================================
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  item_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES menu_items(id)
);

-- =============================================================
-- PARKING SLOTS
-- =============================================================
CREATE TABLE IF NOT EXISTS parking_slots (
  id VARCHAR(10) PRIMARY KEY,           -- e.g. 2W-01, 4W-01
  type ENUM('Two-Wheeler','Four-Wheeler') NOT NULL,
  vehicle_number VARCHAR(20),
  entry_time DATETIME,
  exit_time DATETIME,
  status ENUM('Free','Occupied') DEFAULT 'Free'
);

-- =============================================================
-- BILLS
-- =============================================================
CREATE TABLE IF NOT EXISTS bills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL UNIQUE,
  subtotal DECIMAL(10,2) NOT NULL,
  gst DECIMAL(10,2) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  payment_mode ENUM('Cash','UPI','Card') NOT NULL,
  paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id)
);

-- =============================================================
-- SEED DATA: STAFF
-- Passwords are bcrypt hashes of: Admin@1234, Manager@1234, Waiter@1234, Park@1234
-- =============================================================
-- Default password for ALL staff: Admin@1234
-- Hash generated with bcryptjs.hashSync('Admin@1234', 10)
INSERT INTO staff (name, role, email, password_hash) VALUES
('Arjun Shauryawada', 'Admin', 'admin@shauryawada.com', '$2a$10$FFxOs5fhYrpCmAgmd5u3pu3CU/Ip5qsO.3M4O4H7AWfuoU6BA7F8S'),
('Priya Deshmukh', 'Manager', 'manager@shauryawada.com', '$2a$10$FFxOs5fhYrpCmAgmd5u3pu3CU/Ip5qsO.3M4O4H7AWfuoU6BA7F8S'),
('Rahul Patil', 'Waiter', 'waiter@shauryawada.com', '$2a$10$FFxOs5fhYrpCmAgmd5u3pu3CU/Ip5qsO.3M4O4H7AWfuoU6BA7F8S'),
('Suresh Kamble', 'Parking Attendant', 'parking@shauryawada.com', '$2a$10$FFxOs5fhYrpCmAgmd5u3pu3CU/Ip5qsO.3M4O4H7AWfuoU6BA7F8S');

-- =============================================================
-- SEED DATA: TABLES (T01-T30)
-- Indoor: T01-T15, Outdoor: T16-T24, VIP: T25-T30
-- =============================================================
INSERT INTO tables_info (id, capacity, zone, status) VALUES
('T01', 2, 'Indoor', 'Available'), ('T02', 4, 'Indoor', 'Available'),
('T03', 4, 'Indoor', 'Available'), ('T04', 6, 'Indoor', 'Available'),
('T05', 2, 'Indoor', 'Available'), ('T06', 4, 'Indoor', 'Available'),
('T07', 4, 'Indoor', 'Available'), ('T08', 6, 'Indoor', 'Available'),
('T09', 2, 'Indoor', 'Available'), ('T10', 4, 'Indoor', 'Available'),
('T11', 4, 'Indoor', 'Available'), ('T12', 6, 'Indoor', 'Available'),
('T13', 2, 'Indoor', 'Available'), ('T14', 4, 'Indoor', 'Available'),
('T15', 6, 'Indoor', 'Available'),
('T16', 4, 'Outdoor', 'Available'), ('T17', 4, 'Outdoor', 'Available'),
('T18', 6, 'Outdoor', 'Available'), ('T19', 2, 'Outdoor', 'Available'),
('T20', 4, 'Outdoor', 'Available'), ('T21', 4, 'Outdoor', 'Available'),
('T22', 6, 'Outdoor', 'Available'), ('T23', 2, 'Outdoor', 'Available'),
('T24', 4, 'Outdoor', 'Available'),
('T25', 6, 'VIP', 'Available'), ('T26', 6, 'VIP', 'Available'),
('T27', 4, 'VIP', 'Available'), ('T28', 4, 'VIP', 'Available'),
('T29', 6, 'VIP', 'Available'), ('T30', 6, 'VIP', 'Available');

-- =============================================================
-- SEED DATA: PARKING SLOTS
-- =============================================================
INSERT INTO parking_slots (id, type, status) VALUES
('2W-01','Two-Wheeler','Free'), ('2W-02','Two-Wheeler','Free'),
('2W-03','Two-Wheeler','Free'), ('2W-04','Two-Wheeler','Free'),
('2W-05','Two-Wheeler','Free'), ('2W-06','Two-Wheeler','Free'),
('2W-07','Two-Wheeler','Free'), ('2W-08','Two-Wheeler','Free'),
('2W-09','Two-Wheeler','Free'), ('2W-10','Two-Wheeler','Free'),
('2W-11','Two-Wheeler','Free'), ('2W-12','Two-Wheeler','Free'),
('2W-13','Two-Wheeler','Free'), ('2W-14','Two-Wheeler','Free'),
('2W-15','Two-Wheeler','Free'), ('2W-16','Two-Wheeler','Free'),
('2W-17','Two-Wheeler','Free'), ('2W-18','Two-Wheeler','Free'),
('2W-19','Two-Wheeler','Free'), ('2W-20','Two-Wheeler','Free'),
('4W-01','Four-Wheeler','Free'), ('4W-02','Four-Wheeler','Free'),
('4W-03','Four-Wheeler','Free'), ('4W-04','Four-Wheeler','Free'),
('4W-05','Four-Wheeler','Free'), ('4W-06','Four-Wheeler','Free'),
('4W-07','Four-Wheeler','Free'), ('4W-08','Four-Wheeler','Free'),
('4W-09','Four-Wheeler','Free'), ('4W-10','Four-Wheeler','Free');

-- =============================================================
-- SEED DATA: MENU ITEMS
-- =============================================================
INSERT INTO menu_items (name, category, price, is_available, is_popular) VALUES
-- Starters
('Chicken Tikka', 'Starters', 280, TRUE, TRUE),
('Mutton Seekh Kebab', 'Starters', 320, TRUE, FALSE),
('Fish Fry Kolhapuri', 'Starters', 260, TRUE, TRUE),
('Prawns Masala Fry', 'Starters', 350, TRUE, FALSE),
('Chicken Lollipop', 'Starters', 290, TRUE, TRUE),
-- Main Course
('Mutton Rassa', 'Main Course', 380, TRUE, TRUE),
('Chicken Tambda Rassa', 'Main Course', 320, TRUE, TRUE),
('Fish Curry Malvani', 'Main Course', 340, TRUE, FALSE),
('Mutton Kolhapuri', 'Main Course', 420, TRUE, TRUE),
('Chicken Saguti', 'Main Course', 310, TRUE, FALSE),
-- Biryani
('Chicken Dum Biryani', 'Biryani', 350, TRUE, TRUE),
('Mutton Biryani', 'Biryani', 420, TRUE, TRUE),
('Fish Biryani', 'Biryani', 380, TRUE, FALSE),
('Egg Biryani', 'Biryani', 260, TRUE, FALSE),
-- Tandoor
('Tandoori Chicken Full', 'Tandoor', 450, TRUE, TRUE),
('Tandoori Chicken Half', 'Tandoor', 250, TRUE, FALSE),
('Mutton Tandoor', 'Tandoor', 480, TRUE, FALSE),
('Paneer Tikka', 'Tandoor', 280, TRUE, FALSE),
-- Drinks
('Masala Chaas', 'Drinks', 60, TRUE, FALSE),
('Fresh Lime Soda', 'Drinks', 80, TRUE, FALSE),
('Aam Panna', 'Drinks', 90, TRUE, TRUE),
('Cold Coffee', 'Drinks', 120, TRUE, FALSE),
-- Desserts
('Gulab Jamun', 'Desserts', 100, TRUE, FALSE),
('Shrikhand', 'Desserts', 120, TRUE, TRUE),
('Kulfi Falooda', 'Desserts', 150, TRUE, FALSE),
('Puran Poli', 'Desserts', 90, TRUE, FALSE);
