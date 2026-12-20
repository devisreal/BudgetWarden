import "dotenv/config";
import pg from "pg";

// The pool keeps a few database connections open and shares them between requests,
// which is faster than opening a new connection every time
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

export { pool };
