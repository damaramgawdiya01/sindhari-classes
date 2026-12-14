-- ============================================================
-- SINDHARI CLASSES — Database Schema (PostgreSQL / Supabase)
-- Run this in the Supabase SQL Editor first, then seed.sql
-- ============================================================

CREATE TABLE IF NOT EXISTS notes (
  id VARCHAR(20) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  subject VARCHAR(100),
  exam VARCHAR(100),
  type VARCHAR(20) DEFAULT 'HTML',
  author VARCHAR(150),
  description TEXT,
  source VARCHAR(10) DEFAULT 'admin' CHECK (source IN ('seed','admin')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS books (
  id VARCHAR(20) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(150),
  subject VARCHAR(100),
  exam VARCHAR(100),
  language VARCHAR(50) DEFAULT 'English',
  pages INT DEFAULT 0,
  description TEXT,
  source VARCHAR(10) DEFAULT 'admin' CHECK (source IN ('seed','admin')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS quizzes (
  id VARCHAR(20) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  subject VARCHAR(100),
  exam VARCHAR(100),
  duration INT DEFAULT 600,
  negative_marking NUMERIC(3,2) DEFAULT 0.25,
  source VARCHAR(10) DEFAULT 'admin' CHECK (source IN ('seed','admin')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS quiz_questions (
  id SERIAL PRIMARY KEY,
  quiz_id VARCHAR(20) NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_index INT NOT NULL,
  explanation TEXT
);

CREATE TABLE IF NOT EXISTS mock_tests (
  id VARCHAR(20) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  exam VARCHAR(100),
  q_count INT DEFAULT 20,
  duration INT DEFAULT 1800,
  subjects VARCHAR(255),
  source VARCHAR(10) DEFAULT 'admin' CHECK (source IN ('seed','admin')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pyq (
  id VARCHAR(20) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  exam VARCHAR(100),
  year INT,
  q_count INT DEFAULT 25,
  source VARCHAR(10) DEFAULT 'admin' CHECK (source IN ('seed','admin')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS current_affairs (
  id VARCHAR(20) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  tag VARCHAR(100),
  post_date DATE,
  source VARCHAR(10) DEFAULT 'admin' CHECK (source IN ('seed','admin')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS videos (
  id VARCHAR(20) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  subject VARCHAR(100),
  exam VARCHAR(100),
  duration VARCHAR(20),
  source VARCHAR(10) DEFAULT 'admin' CHECK (source IN ('seed','admin')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS articles (
  id VARCHAR(20) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(150),
  read_time VARCHAR(20),
  source VARCHAR(10) DEFAULT 'admin' CHECK (source IN ('seed','admin')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS downloads (
  id VARCHAR(20) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  file_type VARCHAR(20) DEFAULT 'PDF',
  file_size VARCHAR(20),
  source VARCHAR(10) DEFAULT 'admin' CHECK (source IN ('seed','admin')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
