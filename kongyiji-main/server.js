const express = require('express');
const { Pool } = require('pg');
const path = require('path');
const cors = require('cors');

const app = express();
const port = 3000;

// PostgreSQL connection pool
const pool = new Pool({
    host: 'ep-young-queen-ade3by4t-pooler.c-2.us-east-1.aws.neon.tech',
    port: 5432,
    database: 'neondb',
    user: 'neondb_owner',
    password: 'npg_BODT7CbH4vEq',
    ssl: { rejectUnauthorized: false } // Required for Neon database
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Create table if not exists
async function createTable() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS public.player_score (
                id SERIAL PRIMARY KEY,
                player_name VARCHAR(50) NOT NULL,
                score INTEGER NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log('Table created or already exists');
    } catch (error) {
        console.error('Error creating table:', error);
    }
}

// API endpoint to save score
app.post('/api/save-score', async (req, res) => {
    try {
        const { playerName, score } = req.body;

        if (!playerName || score === undefined) {
            return res.status(400).json({ error: 'Player name and score are required' });
        }

        const result = await pool.query(
            'INSERT INTO public.player_score (player_name, score) VALUES ($1, $2) RETURNING *',
            [playerName, parseInt(score)]
        );

        res.json({
            success: true,
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Error saving score:', error);
        res.status(500).json({ error: 'Failed to save score' });
    }
});

// API endpoint to get top scores
app.get('/api/top-scores', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const result = await pool.query(
            'SELECT player_name, score, created_at FROM public.player_score ORDER BY score DESC LIMIT $1',
            [limit]
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching scores:', error);
        res.status(500).json({ error: 'Failed to fetch scores' });
    }
});

// Initialize database and start server
async function startServer() {
    await createTable();

    app.listen(port, () => {
        console.log(`Snake game server running at http://localhost:${port}`);
        console.log(`Game available at http://localhost:${port}/snake/`);
    });
}

startServer();

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('Shutting down server...');
    await pool.end();
    process.exit(0);
});
