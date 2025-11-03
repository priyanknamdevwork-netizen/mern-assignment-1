const express = require('express');
const cors = require('cors');
const { pool, initDB } = require('./db');

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize database safely
(async () => {
  try {
    await initDB();
    console.log('✅ Database initialized successfully');
  } catch (err) {
    console.error('❌ Error initializing database:', err);
  }
})();

// ✅ FIXED: Properly await query results
app.get('/api/users', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM users ORDER BY id DESC');
    res.json(result.rows || []); // ensure it's always an array
  } catch (err) {
    console.error(err);
    res.status(500).json([]);
  }
});



// ✅ FIXED: Proper DB insert, error handling, and long-running protection
app.post('/api/users', async (req, res) => {
  const { name, email } = req.body;

  // Simple validation
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  // Timeout wrapper (Issue6 fix)
  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Query timeout')), 5000)
  );

  try {
    const queryPromise = pool.query(
      'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *',
      [name, email]
    );

    const result = await Promise.race([queryPromise, timeoutPromise]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error inserting user:', err);

    if (err.code === '23505') {
      // 23505 = unique_violation in Postgres
      return res.status(400).json({ error: 'Email already exists' });
    }

    if (err.message === 'Query timeout') {
      return res.status(504).json({ error: 'Database operation timed out' });
    }

    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});
