import "dotenv/config";
import pg from "pg";

const pool: any = new pg.Pool({
    max: Number(process.env.PGPOOL_MAX) || 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,     
});

pool.on("error", (err: any) => {
    console.error("Unexpected idle client error:", err);
});

export default pool;
