const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.PGURL,
  ssl: false, // disable SSL locally
});

async function initDB() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL
      );
    `);
    console.log("✅ Database initialized");
  } catch (err) {
    console.error("❌ Error initializing database:", err);
  }
}

module.exports = { pool, initDB };
