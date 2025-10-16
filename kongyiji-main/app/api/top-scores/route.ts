import { NextRequest, NextResponse } from 'next/server';
import { Pool } from 'pg';

// 使用环境变量配置数据库连接
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const limit = parseInt(searchParams.get('limit') || '10');

        const result = await pool.query(
            'SELECT player_name, score, created_at FROM public.player_score ORDER BY score DESC LIMIT $1',
            [limit]
        );

        return NextResponse.json(result.rows);

    } catch (error) {
        console.error('Error fetching scores:', error);
        return NextResponse.json(
            { error: 'Failed to fetch scores' },
            { status: 500 }
        );
    }
}
