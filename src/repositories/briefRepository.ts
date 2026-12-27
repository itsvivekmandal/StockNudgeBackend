import pool from "../config/database.ts";

const fetch = async(date: string) => {

    // const result = await pool.query(`
    //     SELECT 
    //         i.id,
    //         i.symbol,
    //         i.name,
    //         i.sector, 
    //         d.date,
    //         d.open,
    //         d.high,
    //         d.low, 
    //         d.close,
    //         d.volume
    //     FROM instruments i
    //     INNER JOIN watchlist w ON i.id = w.instrument_id
    //     LEFT JOIN daily_price d ON w.instrument_id = d.instrument_id
    // `);

    const result = await pool.query(`
        WITH ranked_prices AS (
            SELECT 
                i.id,
                i.symbol,
                i.name,
                i.sector, 
                TO_CHAR(d.date, 'YYYY-MM-DD') AS date,
                d.open,
                d.high,
                d.low, 
                d.close,
                d.volume,
                ROW_NUMBER() OVER (
                    PARTITION BY i.id 
                    ORDER BY d.date DESC NULLS LAST
                ) AS rn
            FROM instruments i
            INNER JOIN watchlist w ON i.id = w.instrument_id
            LEFT JOIN daily_price d ON w.instrument_id = d.instrument_id
            WHERE d.date <= $1
        )
        SELECT 
            id,
            symbol,
            name,
            sector, 
            date,
            open,
            high,
            low, 
            close,
            volume
        FROM ranked_prices
        WHERE rn <= 21
        ORDER BY id, date DESC;
    `, [date]);

    return result.rows;
}

export {fetch};