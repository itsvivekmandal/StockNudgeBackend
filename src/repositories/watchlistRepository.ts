import pool from "../config/database.ts";

const fetch = async() => {
    const result = await pool.query(`
        SELECT instrument_id, symbol, name
        FROM watchlist
        INNER JOIN instruments ON instruments.id = watchlist.instrument_id
    `);

    return result.rows;
}

const store = async(id: number) => {

    const result = await pool.query(
        "INSERT INTO watchlist (instrument_id) VALUES ($1)",
        [id]
    );

    return result.rowCount;
}

const remove = async(id: number) => {

    const result = await pool.query(
        "DELETE FROM watchlist WHERE instrument_id = $1",
        [id]
    );

    return result.rowCount;
}

export {fetch, store, remove};