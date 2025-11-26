CREATE TABLE company (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    legal_form VARCHAR(50) COMMENT 'SASU, SAS, SARL, etc.',
    capital DECIMAL(15, 2),
    siret VARCHAR(14),
    rcs_city VARCHAR(100),
    rcs VARCHAR(50),
    tva_intracom VARCHAR(20),
    street_number VARCHAR(10),
    rm VARCHAR(50),
    street VARCHAR(255),
    postal_code VARCHAR(10),
    city VARCHAR(100),
    country VARCHAR(2) DEFAULT 'FR',
    email VARCHAR(255),
    phone_number VARCHAR(20),
    logo_url VARCHAR(500),
    activity_category VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- USER ROLES TABLE
CREATE TABLE userroles (
    id SERIAL PRIMARY KEY,
    role VARCHAR(50) NOT NULL UNIQUE
);

-- PERMISSIONS TABLE
CREATE TABLE permissions (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    userrole_id INTEGER,
    FOREIGN KEY (userrole_id) REFERENCES userroles(id) ON DELETE CASCADE
);

-- USERS TABLE
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    userrole_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES company(id) ON DELETE CASCADE,
    FOREIGN KEY (userrole_id) REFERENCES userroles(id) ON DELETE SET NULL
);

-- PROFILES TABLE
CREATE TABLE profiles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- PAYMENT METHODS TABLE
CREATE TABLE payment_methods (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL,
    name VARCHAR(100) COMMENT 'virement, chèque, espèces, CB',
    description TEXT COMMENT 'IBAN, instructions',
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES company(id) ON DELETE CASCADE
);

-- CLIENTS TABLE
CREATE TABLE clients (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL,
    name VARCHAR(255) NOT NULL,
    company_registration_number VARCHAR(50) COMMENT 'siret/autre',
    tva_number VARCHAR(20),
    street_number VARCHAR(10),
    street VARCHAR(255),
    postal_code VARCHAR(10),
    city VARCHAR(100),
    country VARCHAR(2),
    email VARCHAR(255),
    phone_number VARCHAR(20),
    logo_url VARCHAR(500),
    activity_category VARCHAR(100),
    default_payment_terms INTEGER COMMENT 'en jours',
    default_payment_method_id INTEGER,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES company(id) ON DELETE CASCADE,
    FOREIGN KEY (default_payment_method_id) REFERENCES payment_methods(id) ON DELETE SET NULL
);

-- INVOICES TABLE
CREATE TABLE invoices (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL,
    client_id INTEGER NOT NULL,
    invoice_number VARCHAR(50) COMMENT 'UNIQUE par company',
    invoice_date DATE NOT NULL,
    due_date DATE,
    status VARCHAR(20) COMMENT 'draft, sent, paid, overdue, cancelled',
    subtotal_ht DECIMAL(15, 2),
    total_tva DECIMAL(15, 2),
    total_ttc DECIMAL(15, 2),
    currency VARCHAR(3) DEFAULT 'EUR',
    payment_method_id INTEGER,
    payment_conditions TEXT,
    notes TEXT,
    paid_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES company(id) ON DELETE CASCADE,
    FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE,
    FOREIGN KEY (payment_method_id) REFERENCES payment_methods(id) ON DELETE SET NULL,
    UNIQUE KEY unique_invoice_per_company (company_id, invoice_number)
);

-- ARTICLES/PRODUCTS TABLE
CREATE TABLE articles (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    default_unit_price_ht DECIMAL(15, 2),
    default_tva_rate DECIMAL(5, 2),
    unit VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES company(id) ON DELETE CASCADE
);

-- INVOICE ARTICLES (Junction table)
CREATE TABLE invoice_articles (
    id SERIAL PRIMARY KEY,
    invoice_id INTEGER NOT NULL,
    article_id INTEGER NOT NULL,
    quantity DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
);

-- ATTACHMENTS TABLE
CREATE TABLE attachments (
    id SERIAL PRIMARY KEY,
    entity_type VARCHAR(50) COMMENT 'company_logo, client_logo, user_avatar, invoice_pdf, invoice_attachment, product_image',
    entity_id INTEGER NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_url VARCHAR(500),
    mime_type VARCHAR(100) COMMENT 'image/png, application/pdf',
    file_size INTEGER COMMENT 'bytes',
    is_primary BOOLEAN DEFAULT FALSE,
    uploaded_by_user_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (uploaded_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_attachments_entity (entity_type, entity_id)
);

-- INVOICE SEQUENCES TABLE
CREATE TABLE invoice_sequences (
    id SERIAL PRIMARY KEY,
    company_id INTEGER NOT NULL,
    year INTEGER NOT NULL COMMENT '2024, 2025',
    prefix VARCHAR(10) COMMENT 'F, FA, FACT - Personnalisable',
    last_number INTEGER DEFAULT 0,
    format VARCHAR(100) COMMENT '{prefix}-{year}-{number:04d} => F-2024-0042',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES company(id) ON DELETE CASCADE,
    UNIQUE KEY unique_sequence_per_company_year (company_id, year)
);

-- PAYMENT STATUS TABLE
CREATE TABLE payment_status (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

-- PAYMENT METHOD (for payments) TABLE
CREATE TABLE payment_method (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

-- PAYMENT TABLE
CREATE TABLE payment (
    id SERIAL PRIMARY KEY,
    invoice_id INTEGER NOT NULL,
    payment_status_id INTEGER NOT NULL,
    payment_method INTEGER NOT NULL,
    year INTEGER NOT NULL COMMENT '2024, 2025',
    last_number INTEGER DEFAULT 0,
    format VARCHAR(100) COMMENT '{prefix}-{year}-{number:04d} => F-2024-0042',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
    FOREIGN KEY (payment_status_id) REFERENCES payment_status(id) ON DELETE RESTRICT,
    FOREIGN KEY (payment_method) REFERENCES payment_method(id) ON DELETE RESTRICT
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX idx_users_company ON users(company_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_clients_company ON clients(company_id);
CREATE INDEX idx_invoices_company ON invoices(company_id);
CREATE INDEX idx_invoices_client ON invoices(client_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_date ON invoices(invoice_date);
CREATE INDEX idx_invoice_articles_invoice ON invoice_articles(invoice_id);
CREATE INDEX idx_invoice_articles_article ON invoice_articles(article_id);
CREATE INDEX idx_articles_company ON articles(company_id);
CREATE INDEX idx_payment_invoice ON payment(invoice_id);


INSERT INTO userroles (role) VALUES 
    ('admin'),
    ('manager'),
    ('accountant'),
    ('viewer');

-- Insert default payment statuses
INSERT INTO payment_status (name) VALUES 
    ('pending'),
    ('partial'),
    ('paid'),
    ('failed'),
    ('refunded');

-- Insert default payment methods
INSERT INTO payment_method (name) VALUES 
    ('virement'),
    ('cheque'),
    ('especes'),
    ('carte_bancaire'),
    ('prelevement');