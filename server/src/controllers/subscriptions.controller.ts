import type { Request, Response } from "express";
import { pool } from "../db/connection.js";
import {
  generateSlug,
  isInThePast,
  validateSubscriptionsForm,
} from "../utils/helpers.js";
import type { Subscription, SubscriptionForm } from "../types/domain.js";

// Every subscription that belongs to the logged in user.
// The $1 in the SQL is filled in safely by the database driver. Never put values
// straight into the SQL text, because that would let people run their own SQL.
export async function getUserSubscriptionsController(
  req: Request,
  res: Response
) {
  const user = req.token;
  try {
    const sql = `SELECT * FROM subscriptions WHERE user_id = $1`;
    const { rows } = await pool.query(sql, [user.id]);
    const subscriptions: Subscription[] = rows;
    res.send(subscriptions);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Can't fetch subscriptions" });
  }
}

// Adds a new subscription for the logged in user
export async function addSubscriptionController(req: Request, res: Response) {
  const formData: SubscriptionForm = req.body;
  const userId = req.token.id;

  const {
    category_id,
    name,
    cost,
    billing_cycle,
    renewal_date,
    is_active = true,
  } = formData;

  const validationResult = validateSubscriptionsForm(formData);

  // A new subscription can't have a renewal date that has already passed. Editing doesn't have this rule.
  if (isInThePast(formData.renewal_date)) {
    validationResult.formIsValid = false;
    validationResult.errors["renewal_date"] =
      "Renewal date cannot be in the past";
  }

  if (!validationResult.formIsValid) {
    return res.status(400).json(validationResult.errors);
  }

  // The slug is the name used in the web address to find this subscription later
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
            subscriptions (user_id, category_id, name, cost, billing_cycle, renewal_date, is_active, slug)
        VALUES
            ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING
            id,
            name,
            cost,
            category_id,
            user_id,
            billing_cycle,
            renewal_date,
            is_active,
            slug,
            created_at
    `;
    const result = await pool.query(sql, [
      userId,
      category_id,
      name,
      cost,
      billing_cycle,
      renewal_date,
      is_active,
      formData.slug,
    ]);

    res.status(201).json({
      success: true,
      subscription: result.rows[0],
      message: `Subscription '${result.rows[0].name}' added successfully`,
    });
  } catch (error) {
    console.error("Error creating subscription:", error);
    res.status(500).json({
      message: "Failed to create subscription",
    });
  }
}

// Edits a subscription. We check the user_id as well as the slug, so that nobody can
// edit a subscription that belongs to someone else
export async function updateSubscriptionController(
  req: Request,
  res: Response
) {
  const subscriptionSlug = req.params.slug;
  const userId = req.token.id;
  const formData: SubscriptionForm = req.body;
  const {
    category_id,
    name,
    cost,
    billing_cycle,
    renewal_date,
    is_active = true,
  } = formData;
  formData.slug = subscriptionSlug;
  const validationResult = validateSubscriptionsForm(req.body);

  if (!validationResult.formIsValid) {
    return res.status(400).json(validationResult.errors);
  }

  try {
    const subscriptionCheck = await pool.query(
      "SELECT * FROM subscriptions WHERE slug = $1 AND user_id = $2",
      [subscriptionSlug, userId]
    );

    if (subscriptionCheck.rows.length === 0) {
      return res.status(404).json({ message: "Subscription not found" });
    }

    if (subscriptionCheck.rows[0].name !== name) {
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
              UPDATE subscriptions
              SET
                  category_id = $1,
                  name = $2,
                  cost = $3,
                  billing_cycle = $4,
                  renewal_date = $5,
                  is_active = $6,
                  slug = $7,
                  updated_at = CURRENT_TIMESTAMP
              WHERE
                  slug = $8
                  AND user_id = $9
              RETURNING
                  id,
                  name,
                  cost,
                  category_id,
                  user_id,
                  billing_cycle,
                  renewal_date,
                  is_active,
                  slug,
                  created_at`;

    const result = await pool.query(sql, [
      category_id,
      name,
      cost,
      billing_cycle,
      renewal_date,
      is_active,
      formData.slug,
      subscriptionSlug,
      userId,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Subscription not found" });
    }

    res.json({
      success: true,
      subscription: result.rows[0],
      message: `Subscription '${result.rows[0].name}' edited !`,
    });
  } catch (error) {
    console.error("Error updating subscription:", error);
    res.status(500).json({ message: "Failed to update subscription" });
  }
}

// Deletes a subscription, but only if it belongs to the logged in user
export async function deleteSubscriptionController(
  req: Request,
  res: Response
) {
  const subscriptionSlug = req.params.slug;
  const userId = req.token.id;

  try {
    const subscriptionCheck = await pool.query(
      "SELECT * FROM subscriptions WHERE slug = $1 AND user_id = $2",
      [subscriptionSlug, userId]
    );

    if (subscriptionCheck.rows.length === 0) {
      return res.status(404).json({ message: "Subscription not found" });
    }

    const sql = `DELETE FROM subscriptions WHERE subscriptions.slug = $1 and user_id = $2`;
    const result = await pool.query(sql, [subscriptionSlug, userId]);
    res.status(204).end();
  } catch (error) {
    console.error("Error deleting subscriptions:", error);
    res.status(500).json({ message: "Failed to delete subscription" });
  }
}
