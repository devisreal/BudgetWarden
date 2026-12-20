import bcrypt from "bcrypt";
import "dotenv/config";
import type { Request, Response } from "express";
import { pool } from "../db/connection.js";
import {
  checkExistingUser,
  generateSlug,
  validateUserForm,
} from "../utils/helpers.js";
import jwt from "jsonwebtoken";
import type {
  LoginForm,
  ProfileForm,
  RegisterForm,
  TokenPayload,
  User,
} from "../types/domain.js";

// How much work bcrypt does to scramble a password. Higher is safer but slower.
const SALT_ROUNDS = 8;

// TypeScript warns that JWT_SECRET could be missing from .env, so fall back to empty text.
// The jwt library refuses an empty secret, so no login tokens are made without a real one.
const JWT_SECRET = process.env.JWT_SECRET || "";

// Creates a new account, and logs the user in by sending back a token
export async function registerController(req: Request, res: Response) {
  const data: RegisterForm = req.body;
  if (!data.username || !data.email || !data.password) {
    return res
      .status(400)
      .json({ message: "You must provide a username, email and password" });
  }
  data.slug = generateSlug(data.username);
  const client = await pool.connect();

  try {
    const userExists = await checkExistingUser(data.username, data.email);
    if (userExists) {
      return res.status(409).json({
        success: false,
        message: "Username or email already taken",
      });
    }

    // Only the scrambled (hashed) password is saved, so even someone who can read
    // the database can't see the real one
    const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);
    const query = `INSERT INTO users (username, email, password, slug) VALUES ($1, $2, $3, $4) RETURNING *;`;

    const result = await client.query(query, [
      data.username,
      data.email,
      hashedPassword,
      data.slug,
    ]);
    const newUser: User = result.rows[0];

    // The token proves who the user is on every later request.
    // Anyone can read what is inside it, so never put a password in here.
    const payload: TokenPayload = {
      id: newUser.id,
      sub: newUser.email,
      slug: newUser.slug,
    };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "8h" });
    res.status(201).json({
      success: true,
      authToken: token,
      message: "Account created successfully!",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Couldn't create new user" });
  } finally {
    // Always give the connection back to the pool, even when something went wrong
    client.release();
  }
}

// Checks the email and password, and sends back a token if they are right
export async function loginController(req: Request, res: Response) {
  const data: LoginForm = req.body;
  if (!data.email || !data.password) {
    return res
      .status(400)
      .json({ message: "You must provide an email and password" });
  }

  try {
    const query = `SELECT * FROM users WHERE email = $1`;
    const { rows } = await pool.query(query, [req.body.email]);

    if (rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const user: User = rows[0];

    // A hash can't be turned back into the password, so bcrypt hashes the password
    // that was typed in and checks that the two match
    const result = await bcrypt.compare(data.password, user.password);
    if (!result) {
      // The same message as for an unknown email, so that nobody can use the login
      // page to find out who has an account
      return res.status(403).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const payload: TokenPayload = {
      id: user.id,
      sub: user.email,
      slug: user.slug,
    };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "8h" });

    res.json({ success: true, message: "Welcome back!", authToken: token });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
}

// The details of the logged in user. req.token was added by the authorise middleware.
export async function profileController(req: Request, res: Response) {
  try {
    const sql = `SELECT * FROM users WHERE id = $1`;

    const { rows } = await pool.query(sql, [req.token.id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const foundUser: User = rows[0];

    // Take out the password and dates. "user" is everything that is left, and
    // that is all we send back.
    const { password, created_at, updated_at, ...user } = foundUser;

    res.json({
      success: true,
      user: user,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Can't fetch user profile" });
  }
}

// Saves changes to the logged in user's details
export async function editProfileController(req: Request, res: Response) {
  const formData: ProfileForm = req.body;
  const user = req.token;
  const { first_name, last_name, username, email, currency, income } = formData;
  formData.slug = user.slug;
  const validationResult = validateUserForm(formData);

  if (!validationResult.formIsValid) {
    return res.status(400).json(validationResult.errors);
  }

  try {
    const userCheck = await pool.query("SELECT * FROM users WHERE id = $1", [
      user.id,
    ]);

    if (userCheck.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    if (userCheck.rows[0].username !== username) {
      // The username changed, so the slug has to change with it
      formData.slug = generateSlug(username);
    }

    const sql = `
            UPDATE users
            SET
                id = $1,
                first_name = $2,
                last_name = $3,
                username = $4,
                email = $5,
                currency = $6,
                income = $7,
                slug = $8,
                updated_at = CURRENT_TIMESTAMP
            WHERE
              id = $9
            RETURNING
                id,
                first_name,
                last_name,
                email,
                username,
                currency,
                income,
                slug,
                updated_at`;

    const result = await pool.query(sql, [
      user.id,
      first_name,
      last_name,
      username,
      email,
      currency,
      income,
      formData.slug,
      user.id,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      success: true,
      user: result.rows[0],
      message: `User '${result.rows[0].username}' edited !`,
    });
  } catch (error) {
    console.error("Error updating user:", error);
    res.status(500).json({ message: "Failed to update user" });
  }
}
