CREATE DATABASE IF NOT EXISTS my_invoice_test
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'api-test'@'%' IDENTIFIED BY 'testpassword';

GRANT ALL PRIVILEGES ON my_invoice_test.* TO 'api-test'@'%';
FLUSH PRIVILEGES;