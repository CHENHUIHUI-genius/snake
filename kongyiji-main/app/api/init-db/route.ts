import { NextResponse } from 'next/server';
import { Pool } from 'pg';

// 使用环境变量配置数据库连接
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

export async function POST() {
    try {
        // Create table with correct structure if it doesn't exist
        await pool.query(`
            CREATE TABLE IF NOT EXISTS public.player_score (
                id SERIAL PRIMARY KEY,
                player_name VARCHAR(50) NOT NULL,
                score INTEGER NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // Check if we need to fix the score column type (in case it was created as array)
        const columnCheck = await pool.query(`
            SELECT data_type FROM information_schema.columns
            WHERE table_name = 'player_score' AND column_name = 'score';
        `);

        if (columnCheck.rows.length > 0 && columnCheck.rows[0].data_type === 'ARRAY') {
            // If score is still an array type, recreate the table
            await pool.query(`DROP TABLE IF EXISTS public.player_score;`);
            await pool.query(`
                CREATE TABLE public.player_score (
                    id SERIAL PRIMARY KEY,
                    player_name VARCHAR(50) NOT NULL,
                    score INTEGER NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `);
        }

        return NextResponse.json({
            success: true,
            message: 'Database initialized successfully'
        });

    } catch (error) {
        console.error('Error initializing database:', error);
        return NextResponse.json(
            { error: 'Failed to initialize database', details: error instanceof Error ? error.message : String(error) },
            { status: 500 }
        );
    }
}
