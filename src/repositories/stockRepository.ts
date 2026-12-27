import pool from "../config/database.ts";

async function getStocks(page: number, limit: number) {
    const offset = (page - 1) * limit
    const result = await pool.query(
        "SELECT * FROM instruments ORDER BY date DESC LIMIT $1 OFFSET $2",
        [limit, offset]
    );
    return result.rows;
}

export {getStocks};