import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';

// 使用环境变量配置数据库连接
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

export async function POST(request: NextRequest) {
    try {
        const { playerName, score } = await request.json();

        if (!playerName || score === undefined) {
            return NextResponse.json(
                { error: 'Player name and score are required' },
                { status: 400 }
            );
        }

        // Table structure is already correct, no need to recreate every time
        // The table was created successfully on first run

        const result = await pool.query(
            'INSERT INTO public.player_score (player_name, score) VALUES ($1, $2) RETURNING *',
            [playerName, parseInt(score)]
        );

        return NextResponse.json({
            success: true,
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error saving score:', error);
        return NextResponse.json(
            { error: 'Failed to save score', details: error instanceof Error ? error.message : String(error) },
            { status: 500 }
        );
    }
}
