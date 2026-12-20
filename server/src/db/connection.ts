import "dotenv/config";
import pg from "pg";

const { PGHOST, PGDATABASE, PGUSER, PGPASSWORD, DATABASE_URL } = process.env;

// The pool keeps a few database connections open and shares them between requests,
// which is faster than opening a new connection every time
const pool = new pg.Pool({
  // host: PGHOST,
  // database: PGDATABASE,
  // user: PGUSER,
  // password: PGPASSWORD,
  // port: 5432,
  connectionString: DATABASE_URL,
});

export { pool };
