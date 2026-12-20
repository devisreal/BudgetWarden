import type { Request, Response } from "express";
import { pool } from "../db/connection.js";
import { generateSlug, validateBudgetsForm } from "../utils/helpers.js";
import type { Budget, BudgetForm } from "../types/domain.js";

// Every budget that belongs to the logged in user.
// The $1 in the SQL is filled in safely by the database driver. Never put values
// straight into the SQL text, because that would let people run their own SQL.
export async function getUserBudgetsController(req: Request, res: Response) {
  const user = req.token;
  try {
    const sql = `SELECT * FROM budgets WHERE user_id = $1`;
    const { rows } = await pool.query(sql, [user.id]);
    const budgets: Budget[] = rows;
    res.send(budgets);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Can't fetch budgets" });
  }
}

// Adds a new budget for the logged in user
export async function addBudgetController(req: Request, res: Response) {
  const formData: BudgetForm = req.body;
  const userId = req.token.id;
  const { category_id, name, amount } = formData;

  const validationResult = validateBudgetsForm(formData);

  if (!validationResult.formIsValid) {
    return res.status(400).json(validationResult.errors);
  }

  // The slug is the name used in the web address to find this budget later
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
            budgets (user_id, category_id, name, amount, slug)
        VALUES
            ($1, $2, $3, $4, $5)
        RETURNING
            id,
            name,
            user_id,
            category_id,
            amount,
            slug,
            created_at
    `;

    const result = await pool.query(sql, [
      userId,
      category_id,
      name,
      amount,
      formData.slug,
    ]);

    res.status(201).json({
      success: true,
      budget: result.rows[0],
      message: `Budget '${result.rows[0].name}' created successfully`,
    });
  } catch (error) {
    console.error("Error creating budget:", error);
    res.status(500).json({
      message: "Failed to create budget",
    });
  }
}
// Edits a budget. We check the user_id as well as the slug, so that nobody can
// edit a budget that belongs to someone else
export async function updateBudgetController(req: Request, res: Response) {
  const budgetSlug = req.params.slug;
  const userId = req.token.id;
  const formData: BudgetForm = req.body;
  const { category_id, name, amount } = formData;
  formData.slug = budgetSlug;
  const validationResult = validateBudgetsForm(req.body);

  if (!validationResult.formIsValid) {
    return res.status(400).json(validationResult.errors);
  }

  try {
    const budgetCheck = await pool.query(
      "SELECT * FROM budgets WHERE slug = $1 AND user_id = $2",
      [budgetSlug, userId]
    );

    if (budgetCheck.rows.length === 0) {
      return res.status(404).json({ message: "Budget not found" });
    }

    if (budgetCheck.rows[0].name !== name) {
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
            UPDATE budgets
            SET
                category_id = $1,
                name = $2,
                amount = $3,              
                slug = $4,
                updated_at = CURRENT_TIMESTAMP
            WHERE
                slug = $5
                AND user_id = $6
            RETURNING
                id,
                name,
                amount,
                slug,
                category_id,
                updated_at`;

    const result = await pool.query(sql, [
      category_id,
      name,
      amount,
      formData.slug,
      budgetSlug,
      userId,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Budget not found" });
    }

    res.json({
      success: true,
      budget: result.rows[0],
      message: `Budget '${result.rows[0].name}' edited !`,
    });
  } catch (error) {
    console.error("Error updating budget:", error);
    res.status(500).json({ message: "Failed to update budget" });
  }
}
// Deletes a budget, but only if it belongs to the logged in user
export async function deleteBudgetController(req: Request, res: Response) {
  const budgetSlug = req.params.slug;
  const userId = req.token.id;

  try {
    const budgetCheck = await pool.query(
      "SELECT * FROM budgets WHERE slug = $1 AND user_id = $2",
      [budgetSlug, userId]
    );

    if (budgetCheck.rows.length === 0) {
      return res.status(404).json({ message: "Budget not found" });
    }

    const sql = `DELETE FROM budgets WHERE budgets.slug = $1 and user_id = $2`;
    const result = await pool.query(sql, [budgetSlug, userId]);
    res.status(204).end();
  } catch (error) {
    console.error("Error deleting budget:", error);
    res.status(500).json({ message: "Failed to delete budget" });
  }
}
