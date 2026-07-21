-- Today's Special Management System — database schema
-- Run against an existing database, e.g.:
--   mysql -u <user> -p <database_name> < schema.sql

-- Managers: authenticated users of the Manager Dashboard.
CREATE TABLE IF NOT EXISTS managers (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_managers_email (email)
) ENGINE=InnoDB;

-- Today's Specials: menu items managed by managers. Customers only ever
-- see rows where is_active = 1.
CREATE TABLE IF NOT EXISTS today_specials (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    dish_name VARCHAR(150) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    description TEXT NULL,
    media_type ENUM('image', 'video') NULL,
    media_path VARCHAR(255) NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_by BIGINT UNSIGNED NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_specials_created_by
        FOREIGN KEY (created_by) REFERENCES managers(id) ON DELETE SET NULL,
    CONSTRAINT chk_specials_price_non_negative CHECK (price >= 0),
    INDEX idx_specials_is_active (is_active),
    INDEX idx_specials_created_by (created_by),
    FULLTEXT INDEX ft_specials_search (title, dish_name)
) ENGINE=InnoDB;
