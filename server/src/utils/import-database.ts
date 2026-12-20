import { pool } from "../db/connection.js";
import fs from "fs";

// Sets up an empty database using sql/database.sql. Run it with: npm run import
//
// WARNING: this deletes every table first, with everything in them. Check which
// database .env points to before you run it.

try {
  const sql = fs.readFileSync("./sql/database.sql", "utf8");
  await pool.query(sql);

  console.log("Database imported successfully");
} catch (error) {
  console.error(`Database import failed: ${error}`);
} finally {
  await pool.end();
}

process.exit();
