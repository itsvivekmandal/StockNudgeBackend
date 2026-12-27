import 'dotenv/config';
import fs from 'fs';
import pg from 'pg';
import {parse} from 'csv-parse/sync';
import { isValidDate } from '../src/helpers/helper.ts';

const file = process.argv[2];
const database = process.env.PGDATABASE;

if(!file || !database) {
    console.error("Usage: npm run import -- <file.csv>  (set PGDATABASE in .env)");
    process.exit(1);
}

const rows = parse(fs.readFileSync(file), {
    columns: true,
    bom: true,
    skip_empty_lines: true
}) as Record<string, string>[];

if (rows.length === 0) throw new Error("CSV has no data rows");
const columns = Object.keys(rows[0]!);

const admin = new pg.Client({ database: "postgres" });
await admin.connect();
const found = await admin.query(
    "SELECT 1 FROM pg_database WHERE datname = $1",
    [database]
);
if (found.rowCount === 0) await admin.query(`CREATE DATABASE ${database}`);
await admin.end();

const table = 'stocks';
const client = new pg.Client();
await client.connect();
try {
    await client.query("BEGIN");
    // await client.query(`
    //     CREATE TABLE IF NOT EXISTS instruments (
    //         id      SERIAL PRIMARY KEY,
    //         date    DATE NOT NULL,
    //         symbol  TEXT NOT NULL,
    //         name    TEXT NOT NULL,
    //         sector  TEXT NOT NULL,
    //         open    NUMERIC(12,2) NOT NULL,
    //         high    NUMERIC(12,2) NOT NULL,
    //         low     NUMERIC(12,2) NOT NULL,
    //         close   NUMERIC(12,2) NOT NULL,
    //         volume  BIGINT NOT NULL,
    //         created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    //         updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    //         UNIQUE (symbol, date)
    //     )
    // `);

    await client.query(`
        CREATE TABLE IF NOT EXISTS instruments (
            id      SERIAL PRIMARY KEY,
            symbol  TEXT NOT NULL,
            name    TEXT NOT NULL,
            sector  TEXT NOT NULL,
            created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            UNIQUE (symbol)
        )
    `);

    await client.query(`
        CREATE TABLE IF NOT EXISTS daily_price (
            id      SERIAL PRIMARY KEY,
            instrument_id INT NOT NULL REFERENCES instruments(id) ON DELETE CASCADE,
            date    DATE NOT NULL,
            open    NUMERIC(12,2) NOT NULL,
            high    NUMERIC(12,2) NOT NULL,
            low     NUMERIC(12,2) NOT NULL,
            close   NUMERIC(12,2) NOT NULL,
            volume  BIGINT NOT NULL,
            created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            UNIQUE (instrument_id, date)
        )
    `);

    await client.query(`
        CREATE TABLE IF NOT EXISTS watchlist (
            id      SERIAL PRIMARY KEY,
            instrument_id INT NOT NULL REFERENCES instruments(id) ON DELETE CASCADE,
            created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            UNIQUE (instrument_id)
        )
    `);

    // const sql = `
    //     INSERT INTO instruments (${columns.join(", ")})
    //     VALUES (${columns.map((_, i) => `$${i + 1}`).join(", ")})
    //     ON CONFLICT (symbol, date) DO NOTHING
    // `;

    const instrumentCols = ["symbol", "name", "sector"];
    const priceCols = ["instrument_id", "date", "open", "high", "low", "close", "volume"];

    const instrumentSql = `
        INSERT INTO instruments (${instrumentCols.join(", ")})
        VALUES (${instrumentCols.map((_, i) => `$${i + 1}`).join(", ")})
        ON CONFLICT (symbol) DO UPDATE SET
            name = EXCLUDED.name,
            sector = EXCLUDED.sector,
            updated_at = NOW()
        RETURNING id
    `;

    const dailyPriceSql = `
        INSERT INTO daily_price (${priceCols.join(", ")})
        VALUES (${priceCols.map((_, i) => `$${i + 1}`).join(", ")})
        ON CONFLICT (instrument_id, date) DO UPDATE SET
            open = EXCLUDED.open,
            high = EXCLUDED.high,
            low = EXCLUDED.low,
            close = EXCLUDED.close,
            volume = EXCLUDED.volume,
            updated_at = NOW()
    `;

    const skipped: string[] = [];
    let i = 1;
    for (const row of rows) {
        let reason = "";
        const missing = columns.filter((c) => !row[c]?.trim());

        if (missing.length > 0) {
            reason = `missing value: ${missing.join(", ")}`;
        } else if (!isValidDate(row.date)) {
            reason = "invalid date";
        } else {
            // const result = await client.query(sql, columns.map((c) => row[c]));
            const instValues = instrumentCols.map((col) => row[col]);
            const instResult = await client.query(instrumentSql, instValues);
            const instrumentId = instResult.rows[0].id;

            const rowWithId: any = { ...row, instrument_id: instrumentId };
            const priceValues = priceCols.map((col) => rowWithId[col]);
            const result = await client.query(dailyPriceSql, priceValues);
            if (result.rowCount === 0) reason = "duplicate symbol and date";
        }

        if (reason) {
            skipped.push(JSON.stringify({
                time: new Date().toISOString(),
                file,
                record: i, // data row number, not counting the header
                reason: reason,
                row,
            }));
        }
        i++;
    }

  await client.query("COMMIT");

    if (skipped.length > 0) {
        fs.mkdirSync("logs", { recursive: true });
        fs.appendFileSync("logs/skipped.log", skipped.join("\n") + "\n");
    }


  console.log(`Inserted ${rows.length} rows into ${table}`);
} catch (err) {
    await client.query("ROLLBACK");
    throw err;
} finally {
    await client.end();
}

// function isValidDate(value: string | undefined): boolean {
//   if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
//   const d = new Date(`${value}T00:00:00Z`);
//   return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value);
// }

// console.log(rows);