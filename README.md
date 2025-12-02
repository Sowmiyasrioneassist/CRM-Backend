# Node.js API with PostgreSQL

Simple Express API connected to PostgreSQL.

## Setup

1. Install dependencies
   ```bash
   npm install
   ```
2. Configure environment variables in `.env` (already created with defaults).
3. Run Postgres locally and create database `mydb` plus a `users` table for the sample route:
   ```sql
   CREATE TABLE users (
     id SERIAL PRIMARY KEY,
     name TEXT
   );
   INSERT INTO users (name) VALUES ('Alice'), ('Bob');
   ```
4. Start server
   ```bash
   npm run dev
   ```

The API will be available at http://localhost:3000
