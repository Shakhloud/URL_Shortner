-- =============================================
-- URL Shortener Database Initialization Script
-- Run this script to create the database schema
-- =============================================

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create unique indexes for users
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users (email);
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username ON users (username);

-- Create links table
CREATE TABLE IF NOT EXISTS links (
    id SERIAL PRIMARY KEY,
    user_id INTEGER,
    long_url TEXT NOT NULL,
    short_code VARCHAR(20) NOT NULL UNIQUE,
    custom_alias VARCHAR(50) UNIQUE,
    clicks INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_links_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Create indexes for links table
CREATE UNIQUE INDEX IF NOT EXISTS idx_links_short_code ON links (short_code);
CREATE UNIQUE INDEX IF NOT EXISTS idx_links_custom_alias ON links (custom_alias) WHERE custom_alias IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_links_user_id ON links (user_id);

-- Create link_stats table
CREATE TABLE IF NOT EXISTS link_stats (
    id SERIAL PRIMARY KEY,
    link_id INTEGER NOT NULL,
    user_id INTEGER,
    clicked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    CONSTRAINT fk_link_stats_link FOREIGN KEY (link_id) REFERENCES links(id) ON DELETE CASCADE,
    CONSTRAINT fk_link_stats_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Create indexes for link_stats table
CREATE INDEX IF NOT EXISTS idx_link_stats_link_id ON link_stats (link_id);
CREATE INDEX IF NOT EXISTS idx_link_stats_clicked_at ON link_stats (clicked_at);

-- =============================================
-- Sample data for testing (optional)
-- =============================================

-- Uncomment the following lines to insert sample data:

-- INSERT INTO users (email, username, password_hash) VALUES 
-- ('admin@example.com', 'admin', '$2b$10$sample_hash_here');

-- INSERT INTO links (user_id, long_url, short_code, custom_alias) VALUES 
-- (1, 'https://example.com/very/long/url/that/needs/shortening', 'abc12345', 'my-link');

COMMENT ON TABLE users IS 'Stores user account information with email, username and hashed password';
COMMENT ON TABLE links IS 'Stores shortened URL links with short_code and optional custom_alias';
COMMENT ON TABLE link_stats IS 'Stores click statistics for links including IP address tracking';
