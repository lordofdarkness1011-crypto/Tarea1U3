CREATE TABLE IF NOT EXISTS app_users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  role VARCHAR(50) NOT NULL DEFAULT 'Customer',
  customer_id VARCHAR(5) NULL,
  password VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Usuarios por defecto para pruebas manuales
-- Contraseñas: admin123 y customer123
INSERT INTO app_users (email, name, role, customer_id, password) VALUES 
('admin@test.com', 'Admin User', 'Admin', NULL, '$2b$10$gRe2y7xEUdplZ9VSr2rtq.B5CuFdsm2BSZOjtRQK75VV8BpdVohG.'),
('customer@test.com', 'Customer User', 'Customer', 'ALFKI', '$2b$10$oxUjJt4Gr1CBn5f0VfiNxe.uw20xlwHDpmwG/6A8sFGWP1YTcE4iK')
ON CONFLICT DO NOTHING;
