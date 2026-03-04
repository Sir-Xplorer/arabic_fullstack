
import express from 'express';
import { Pool } from '@neondatabase/serverless';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Neon Serverless Connection
// The @neondatabase/serverless Pool is a drop-in replacement for pg.Pool
// but optimized for serverless functions and HTTP/WebSocket environments.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(cors());
app.use(express.json());

/**
 * Helper to map database snake_case columns to frontend camelCase properties
 */
const mapRow = (row) => ({
  id: row.id,
  english: row.english,
  arabic: row.arabic,
  notes: row.notes,
  aiInsight: row.ai_insight,
  createdAt: Number(row.created_at)
});

// GET all entries
app.get('/api/vocab', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM vocab ORDER BY created_at DESC');
    res.json(result.rows.map(mapRow));
  } catch (err) {
    console.error('Database Error:', err);
    res.status(500).json({ error: 'Database fetch failed' });
  }
});

// POST a new entry
app.post('/api/vocab', async (req, res) => {
  const { english, arabic, notes } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO vocab (english, arabic, notes) VALUES ($1, $2, $3) RETURNING *',
      [english, arabic, notes || null]
    );
    res.status(201).json(mapRow(result.rows[0]));
  } catch (err) {
    console.error('Database Error:', err);
    res.status(500).json({ error: 'Failed to create entry' });
  }
});

// POST bulk entries (Magic Scan)
app.post('/api/vocab/bulk', async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Invalid items array' });
  }

  try {
    const placeholders = items
      .map((_, i) => `($${i * 2 + 1}, $${i * 2 + 2})`)
      .join(', ');
    
    const values = items.flatMap(item => [item.english, item.arabic]);
    
    const result = await pool.query(
      `INSERT INTO vocab (english, arabic) VALUES ${placeholders} RETURNING *`,
      values
    );
    
    res.status(201).json(result.rows.map(mapRow));
  } catch (err) {
    console.error('Database Error:', err);
    res.status(500).json({ error: 'Bulk insertion failed' });
  }
});

// PUT update an entry
app.put('/api/vocab/:id', async (req, res) => {
  const { id } = req.params;
  const { english, arabic, notes, aiInsight } = req.body;
  try {
    const result = await pool.query(
      `UPDATE vocab 
       SET english = $1, arabic = $2, notes = $3, ai_insight = $4 
       WHERE id = $5 
       RETURNING *`,
      [english, arabic, notes || null, aiInsight || null, id]
    );
    
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Entry not found' });
    }
    
    res.json(mapRow(result.rows[0]));
  } catch (err) {
    console.error('Database Error:', err);
    res.status(500).json({ error: 'Update failed' });
  }
});

// DELETE an entry
app.delete('/api/vocab/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM vocab WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Entry not found' });
    }
    res.status(204).send();
  } catch (err) {
    console.error('Database Error:', err);
    res.status(500).json({ error: 'Delete failed' });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port} using Neon Serverless driver.`);
});
