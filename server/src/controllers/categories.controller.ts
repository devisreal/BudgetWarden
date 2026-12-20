import type { Request, Response } from "express";
import { pool } from "../db/connection.js";
import type {
  Category,
  CategorySpend,
  CategorySpendRow,
} from "../types/domain.js";

// Every category, for the dropdowns in the forms
export async function getCategories(_req: Request, res: Response) {
  try {
    const sql = `SELECT * FROM categories`;
    const { rows } = await pool.query(sql);
    const categories: Category[] = rows;
    res.send(categories);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Can't fetch categories" });
  }
}

// How much the user has spent in each category. Only paid bills are counted.
export async function getCategorySpend(req: Request, res: Response) {
  try {
    const userId = req.token.id; // From authentication middleware

    const result = await pool.query(
      `SELECT 
        c.name AS category,
        SUM(b.amount) AS total_amount
       FROM bills b
       JOIN categories c ON b.category_id = c.id
       WHERE b.user_id = $1 AND b.is_paid = true
       GROUP BY c.name
       ORDER BY total_amount DESC`,
      [userId],
    );

    const rows: CategorySpendRow[] = result.rows;

    // Add up every category. The amounts arrive as text, so turn them into numbers first.
    const grandTotal = rows.reduce(
      (sum, row) => sum + Number(row.total_amount),
      0,
    );

    const categories: CategorySpend[] = rows.map((row) => ({
      name: row.category,
      amount: Number(row.total_amount),
      // Dividing by 0 doesn't give a real number, so use 0% when nothing was spent
      percentage:
        grandTotal > 0
          ? Math.round((Number(row.total_amount) / grandTotal) * 100)
          : 0,
    }));

    const response = {
      grandTotal: grandTotal,
      categories: categories,
    };

    res.json(response);
  } catch (error) {
    console.error("Error fetching spending by category:", error);
    res.status(500).json({ message: "Failed to fetch spending data" });
  }
}
