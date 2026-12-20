import type { Request, Response } from "express";
import { pool } from "../db/connection.js";
import {
  generateSlug,
  isInThePast,
  validateBillsForm,
} from "../utils/helpers.js";
import type { Bill, BillForm } from "../types/domain.js";

// Every bill that belongs to the logged in user.
// The $1 in the SQL is filled in safely by the database driver. Never put values
// straight into the SQL text, because that would let people run their own SQL.
export async function getUserBillsController(req: Request, res: Response) {
  const user = req.token;
  try {
    const sql = `SELECT * FROM bills WHERE user_id = $1`;
    const { rows } = await pool.query(sql, [user.id]);
    const bills: Bill[] = rows;
    res.send(bills);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Can't fetch bills" });
  }
}

// Adds a new bill for the logged in user
export async function addBillController(req: Request, res: Response) {
  const formData: BillForm = req.body;
  const userId = req.token.id;
  const { category_id, name, amount, due_date, is_paid = false } = formData;

  const validationResult = validateBillsForm(formData);

  // A new bill can't already be overdue. Editing doesn't have this rule.
  if (isInThePast(formData.due_date)) {
    validationResult.formIsValid = false;
    validationResult.errors["due_date"] = "Due date cannot be in the past";
  }

  if (!validationResult.formIsValid) {
    return res.status(400).json(validationResult.errors);
  }

  // The slug is the name used in the web address to find this bill later
  formData.slug = generateSlug(formData.name);

  try {
    const categoryCheck = await pool.query(
      "SELECT * FROM categories WHERE id = $1",
      [category_id]
    );

    if (categoryCheck.rows.length === 0) {
      return res.status(400).json({ message: "Category not found" });
    }

    const sql = `
        INSERT INTO
            bills (user_id, category_id, name, amount, due_date, is_paid, slug)
        VALUES
            ($1, $2, $3, $4, $5, $6, $7)
        RETURNING
            id,
            name,
            amount,
            due_date,
            is_paid,
            slug,
            created_at
    `;

    const result = await pool.query(sql, [
      userId,
      category_id,
      name,
      amount,
      due_date,
      is_paid,
      formData.slug,
    ]);

    res.status(201).json({
      success: true,
      bill: result.rows[0],
      message: `Bill '${result.rows[0].name}' created successfully`,
    });
  } catch (error) {
    console.error("Error creating bill:", error);
    res.status(500).json({
      message: "Failed to create bill",
    });
  }
}

// Edits a bill. We check the user_id as well as the slug, so that nobody can
// edit a bill that belongs to someone else
export async function updateBillController(req: Request, res: Response) {
  const billSlug = req.params.slug;
  const userId = req.token.id;
  const formData: BillForm = req.body;
  const { category_id, name, amount, due_date, is_paid } = formData;
  formData.slug = billSlug;
  const validationResult = validateBillsForm(req.body);

  if (!validationResult.formIsValid) {
    return res.status(400).json(validationResult.errors);
  }

  try {
    const billCheck = await pool.query(
      "SELECT * FROM bills WHERE slug = $1 AND user_id = $2",
      [billSlug, userId]
    );

    if (billCheck.rows.length === 0) {
      return res.status(404).json({ message: "Bill not found" });
    }

    if (billCheck.rows[0].name !== name) {
      // The name changed, so the slug has to change with it
      formData.slug = generateSlug(formData.name);
    }

    const categoryCheck = await pool.query(
      "SELECT * FROM categories WHERE id = $1",
      [category_id]
    );

    if (categoryCheck.rows.length === 0) {
      return res.status(400).json({ message: "Category not found" });
    }

    const sql = `
            UPDATE bills
            SET
                category_id = $1,
                name = $2,
                amount = $3,
                due_date = $4,
                is_paid = $5,
                slug = $6,
                updated_at = CURRENT_TIMESTAMP
            WHERE
                slug = $7
                AND user_id = $8
            RETURNING
                id,
                name,
                amount,
                due_date,
                is_paid,
                slug,
                category_id,
                updated_at`;

    const result = await pool.query(sql, [
      category_id,
      name,
      amount,
      due_date,
      is_paid,
      formData.slug,
      billSlug,
      userId,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Bill not found" });
    }

    res.json({
      success: true,
      bill: result.rows[0],
      message: `Bill '${result.rows[0].name}' edited !`,
    });
  } catch (error) {
    console.error("Error updating bill:", error);
    res.status(500).json({ message: "Failed to update bill" });
  }
}

// Deletes a bill, but only if it belongs to the logged in user
export async function deleteBillController(req: Request, res: Response) {
  const billSlug = req.params.slug;
  const userId = req.token.id;

  try {
    const billCheck = await pool.query(
      "SELECT * FROM bills WHERE slug = $1 AND user_id = $2",
      [billSlug, userId]
    );

    if (billCheck.rows.length === 0) {
      return res.status(404).json({ message: "Bill not found" });
    }

    const sql = `DELETE FROM bills WHERE bills.slug = $1 and user_id = $2`;
    const result = await pool.query(sql, [billSlug, userId]);
    res.status(204).end();
  } catch (error) {
    console.error("Error deleting bill:", error);
    res.status(500).json({ message: "Failed to delete bill" });
  }
}
